import { useEffect, useRef, useState } from 'react';
import { worldInput } from '../../scene/controller/inputStore';

interface VirtualJoystickProps {
  disabled: boolean;
}

const MAX_RADIUS = 34;

/**
 * Multi-touch-safe virtual joystick for mobile/tablet free-walk (OD-22, SRS-FR-018).
 * Tracks a single pointerId and cleanly resets on blur, resize, cancel, or disabled.
 */
export function VirtualJoystick({ disabled }: VirtualJoystickProps) {
  const baseRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const resetStick = () => {
    pointerIdRef.current = null;
    worldInput.joyX = 0;
    worldInput.joyY = 0;
    setKnob({ x: 0, y: 0, active: false });
  };

  useEffect(() => {
    if (disabled) resetStick();
  }, [disabled]);

  useEffect(() => {
    const handleGlobalReset = () => resetStick();
    window.addEventListener('blur', handleGlobalReset);
    window.addEventListener('resize', handleGlobalReset);
    return () => {
      window.removeEventListener('blur', handleGlobalReset);
      window.removeEventListener('resize', handleGlobalReset);
      resetStick();
    };
  }, []);

  const updateFromClientPoint = (clientX: number, clientY: number) => {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    worldInput.joyX = dx / MAX_RADIUS;
    worldInput.joyY = dy / MAX_RADIUS;
    setKnob({ x: dx, y: dy, active: true });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || pointerIdRef.current !== null) return;
    e.stopPropagation();
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientPoint(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromClientPoint(e.clientX, e.clientY);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resetStick();
  };

  return (
    <div
      ref={baseRef}
      className={`joystick-base ${knob.active ? 'is-active' : ''} ${disabled ? 'is-disabled' : ''}`}
      role="group"
      aria-label="Joystick virtual untuk berjalan"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <div
        className="joystick-knob"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  );
}

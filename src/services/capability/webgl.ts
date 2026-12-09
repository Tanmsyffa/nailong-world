export interface RuntimeCapabilities {
  webglSupported: boolean;
  prefersReducedMotion: boolean;
  isTouchLikely: boolean;
}

export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function detectPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function detectTouchLikely(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    'ontouchstart' in window ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0)
  );
}

export function detectRuntimeCapabilities(): RuntimeCapabilities {
  return {
    webglSupported: detectWebGLSupport(),
    prefersReducedMotion: detectPrefersReducedMotion(),
    isTouchLikely: detectTouchLikely(),
  };
}

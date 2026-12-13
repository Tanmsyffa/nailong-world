import { Suspense, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import type { ThreeElements } from '@react-three/fiber';
import * as THREE from 'three';

interface GlbModelProps {
  path: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  /**
   * When set (in meters), automatically normalizes ANY external GLB (Tripo3D, Meshy,
   * Hunyuan3D, Blender) so its total height equals targetHeight, horizontally centered
   * at X=0 Z=0, and bottom edge grounded cleanly on Y=0 (zero sinking or giant scale!).
   */
  targetHeight?: number;
  /** Optional Y-axis yaw correction in radians if an external GLB exports facing away */
  facingOffsetY?: number;
  name?: string;
}

function GlbInner({
  path,
  targetHeight,
  facingOffsetY = 0,
  position,
  rotation,
  scale,
  name,
}: GlbModelProps & ThreeElements['group']) {
  const { scene } = useGLTF(path);

  const normalized = useMemo(() => {
    const cloned = scene.clone(true);
    cloned.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    if (targetHeight && targetHeight > 0) {
      cloned.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(cloned);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      if (size.y > 0.0001) {
        const s = targetHeight / size.y;
        const wrapper = new THREE.Group();
        cloned.scale.multiplyScalar(s);
        // Shift horizontally centered & plant feet strictly at y = 0
        cloned.position.set(-center.x * s, -box.min.y * s, -center.z * s);
        if (facingOffsetY !== 0) {
          wrapper.rotation.y = facingOffsetY;
        }
        wrapper.add(cloned);
        return wrapper;
      }
    }

    if (facingOffsetY !== 0) {
      const wrapper = new THREE.Group();
      wrapper.rotation.y = facingOffsetY;
      wrapper.add(cloned);
      return wrapper;
    }

    return cloned;
  }, [scene, targetHeight, facingOffsetY]);

  return (
    <primitive
      object={normalized}
      position={position}
      rotation={rotation}
      scale={scale}
      name={name}
    />
  );
}

export function GlbModel(props: GlbModelProps) {
  return (
    <Suspense fallback={null}>
      <GlbInner {...props} />
    </Suspense>
  );
}

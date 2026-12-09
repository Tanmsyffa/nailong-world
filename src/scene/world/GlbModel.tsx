import { Suspense, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import type { ThreeElements } from '@react-three/fiber';

interface GlbModelProps {
  path: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  name?: string;
}

function GlbInner({ path, ...groupProps }: GlbModelProps & ThreeElements['group']) {
  const { scene } = useGLTF(path);
  // Clone hierarchy so multiple props can share underlying BufferGeometry & Material safely
  const cloned = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={cloned} {...groupProps} />;
}

export function GlbModel(props: GlbModelProps) {
  return (
    <Suspense fallback={null}>
      <GlbInner {...props} />
    </Suspense>
  );
}

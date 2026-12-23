import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AirflowAnimationProps {
  active: boolean;
}

export const AirflowAnimation: React.FC<AirflowAnimationProps> = ({ active }) => {
  const particlesRef = useRef<(THREE.Mesh | null)[]>([]);

  const particles = useMemo(() => {
    return Array.from({ length: 16 }).map((_, i) => ({
      offsetX: ((i % 4) - 1.5) * 0.16,
      offsetY: (Math.floor(i / 4) - 1.5) * 0.14,
      phase: (i * 0.19) % 1,
    }));
  }, []);

  useFrame((state) => {
    if (!active) return;
    const t = state.clock.getElapsedTime();
    particlesRef.current.forEach((mesh, i) => {
      if (!mesh) return;
      const p = particles[i];
      const progress = (t * 0.95 + p.phase) % 1;
      mesh.position.z = 2.2 + progress * 1.9;
      mesh.position.x = p.offsetX * (1 + progress * 0.6);
      mesh.position.y = 1.85 + p.offsetY * (1 + progress * 0.5) + Math.sin(t * 3 + i) * 0.03;
      const scale = Math.sin(progress * Math.PI);
      mesh.scale.setScalar(Math.max(0.01, scale));
    });
  });

  if (!active) return null;

  return (
    <group>
      {particles.map((p, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            particlesRef.current[idx] = el;
          }}
          position={[p.offsetX, 1.85 + p.offsetY, 2.2]}
        >
          <sphereGeometry args={[0.035, 6, 6]} />
          <meshStandardMaterial
            color="#a7f3d0"
            emissive="#34d399"
            emissiveIntensity={0.8}
            transparent
            opacity={0.55}
          />
        </mesh>
      ))}
    </group>
  );
};


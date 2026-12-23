import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface WaterFlowAnimationProps {
  active: boolean;
}

export const WaterFlowAnimation: React.FC<WaterFlowAnimationProps> = ({ active }) => {
  const pipePulsesRef = useRef<(THREE.Mesh | null)[]>([]);
  const dropletsRef = useRef<(THREE.Mesh | null)[]>([]);

  const bedZPositions = useMemo(() => [-1.8, 0.4, 2.6], []);
  const nozzleXPositions = useMemo(() => [-4.2, -3.0, -1.8, -0.6, 0.6], []);

  const droplets = useMemo(() => {
    const list: { x: number; z: number; phase: number }[] = [];
    bedZPositions.forEach((z) => {
      nozzleXPositions.forEach((x, idx) => {
        list.push({ x, z, phase: (idx * 0.23 + z * 0.17) % 1 });
      });
    });
    return list;
  }, [bedZPositions, nozzleXPositions]);

  useFrame((state) => {
    if (!active) return;
    const t = state.clock.getElapsedTime();

    // Animate pulses along the 3 lateral pipes
    pipePulsesRef.current.forEach((mesh, i) => {
      if (!mesh) return;
      const bedIdx = i % 3;
      const offset = Math.floor(i / 3) * 0.33;
      const progress = (t * 0.8 + offset) % 1;
      mesh.position.x = -5.2 + progress * 6.0;
      mesh.position.z = bedZPositions[bedIdx];
    });

    // Animate falling water droplets
    dropletsRef.current.forEach((mesh, i) => {
      if (!mesh) return;
      const d = droplets[i];
      const fall = (t * 1.6 + d.phase) % 1;
      mesh.position.y = 0.72 - fall * 0.42;
      mesh.scale.setScalar(1 - fall * 0.35);
    });
  });

  if (!active) return null;

  return (
    <group>
      {/* Pipe flow pulses */}
      {Array.from({ length: 9 }).map((_, idx) => (
        <mesh
          key={`pulse-${idx}`}
          ref={(el) => {
            pipePulsesRef.current[idx] = el;
          }}
          position={[-5.2, 0.75, bedZPositions[idx % 3]]}
        >
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0ea5e9"
            emissiveIntensity={1.6}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}

      {/* Falling irrigation spray droplets */}
      {droplets.map((d, idx) => (
        <mesh
          key={`drop-${idx}`}
          ref={(el) => {
            dropletsRef.current[idx] = el;
          }}
          position={[d.x, 0.6, d.z]}
        >
          <sphereGeometry args={[0.032, 6, 6]} />
          <meshStandardMaterial
            color="#7dd3fc"
            emissive="#38bdf8"
            emissiveIntensity={1.1}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}
    </group>
  );
};


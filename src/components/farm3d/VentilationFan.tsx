import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface VentilationFanProps {
  fanON: boolean;
  isOnline: boolean;
}

export const VentilationFan: React.FC<VentilationFanProps> = ({ fanON, isOnline }) => {
  const bladesRef = useRef<THREE.Group>(null);
  const speedRef = useRef(0);

  useFrame((_, delta) => {
    const targetSpeed = fanON && isOnline ? 14 : 0;
    speedRef.current = THREE.MathUtils.lerp(speedRef.current, targetSpeed, Math.min(1, delta * 3));
    if (bladesRef.current && speedRef.current > 0.05) {
      bladesRef.current.rotation.z += delta * speedRef.current;
    }
  });

  const ledColor = !isOnline ? '#6b7280' : fanON ? '#22c55e' : '#475569';

  return (
    <group position={[0, 1.85, 2.05]}>
      {/* Fan Housing */}
      <mesh castShadow>
        <boxGeometry args={[0.9, 0.9, 0.14]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Circular Shroud */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.36, 0.04, 10, 24]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Rotating Blades */}
      <group ref={bladesRef} position={[0, 0, 0.03]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.06, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.2} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 5]}>
            <mesh position={[0, 0.18, 0]} rotation={[0.35, 0, 0]}>
              <boxGeometry args={[0.09, 0.28, 0.015]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.4} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Status LED */}
      <mesh position={[0.36, 0.36, 0.08]}>
        <sphereGeometry args={[0.04, 10, 10]} />
        <meshStandardMaterial
          color={ledColor}
          emissive={ledColor}
          emissiveIntensity={fanON && isOnline ? 2.0 : 0.2}
        />
      </mesh>
    </group>
  );
};


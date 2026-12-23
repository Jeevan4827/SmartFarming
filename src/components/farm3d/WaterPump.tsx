import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface WaterPumpProps {
  pumpON: boolean;
  isOnline: boolean;
}

export const WaterPump: React.FC<WaterPumpProps> = ({ pumpON, isOnline }) => {
  const rotorRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (rotorRef.current && pumpON && isOnline) {
      rotorRef.current.rotation.x += delta * 12;
    }
  });

  const statusColor = !isOnline ? '#6b7280' : pumpON ? '#38bdf8' : '#334155';

  return (
    <group position={[-5.9, 0, -2.5]}>
      {/* Concrete pad */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[0.9, 0.1, 0.7]} />
        <meshStandardMaterial color="#64748b" roughness={0.9} />
      </mesh>

      {/* Pump motor body */}
      <mesh position={[0, 0.3, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.18, 0.18, 0.5, 16]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Rotating impeller indicator */}
      <mesh ref={rotorRef} position={[0.27, 0.3, 0]} castShadow>
        <boxGeometry args={[0.04, 0.24, 0.06]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.2} />
      </mesh>

      {/* Status LED */}
      <mesh position={[0, 0.51, 0]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial
          color={statusColor}
          emissive={statusColor}
          emissiveIntensity={pumpON && isOnline ? 2.2 : 0.2}
        />
      </mesh>
    </group>
  );
};


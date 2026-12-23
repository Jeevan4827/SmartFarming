import React from 'react';
import type { SoilStatus } from '../../types/farm';

interface SoilMoistureIndicatorProps {
  soilStatus: SoilStatus;
  isOnline: boolean;
}

export const SoilMoistureIndicator: React.FC<SoilMoistureIndicatorProps> = ({
  soilStatus,
  isOnline,
}) => {
  const ledColor = !isOnline
    ? '#6b7280'
    : soilStatus === 'DRY'
    ? '#f97316'
    : '#22c55e';

  return (
    <group position={[-4.6, 0.32, 0.4]}>
      {/* Probe stake */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.02, 0.5, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Sensor head */}
      <mesh position={[0, 0.54, 0]} castShadow>
        <boxGeometry args={[0.18, 0.14, 0.12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.4} />
      </mesh>
      {/* Status LED */}
      <mesh position={[0, 0.63, 0]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial
          color={ledColor}
          emissive={ledColor}
          emissiveIntensity={isOnline ? 1.8 : 0.1}
        />
      </mesh>
    </group>
  );
};

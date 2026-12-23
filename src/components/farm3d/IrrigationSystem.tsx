import React from 'react';
import { WaterPump } from './WaterPump';
import { WaterFlowAnimation } from './WaterFlowAnimation';

interface IrrigationSystemProps {
  pumpON: boolean;
  isOnline: boolean;
}

export const IrrigationSystem: React.FC<IrrigationSystemProps> = ({
  pumpON,
  isOnline,
}) => {
  const pipeColor = pumpON && isOnline ? '#38bdf8' : '#475569';
  const bedZPositions = [-1.8, 0.4, 2.6];

  return (
    <group>
      {/* Water Tank */}
      <group position={[-6.2, 0, -4.2]}>
        {/* Tank Stand */}
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.82, 0.9, 0.5, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
        {/* Tank Body */}
        <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.78, 0.78, 1.5, 20]} />
          <meshStandardMaterial color="#1e293b" metalness={0.3} roughness={0.4} />
        </mesh>
        {/* Visible Water Level Ring */}
        <mesh position={[0, 1.15, 0]}>
          <cylinderGeometry args={[0.79, 0.79, 0.9, 20]} />
          <meshStandardMaterial
            color="#0284c7"
            transparent
            opacity={0.45}
            roughness={0.2}
          />
        </mesh>
        {/* Tank Cap */}
        <mesh position={[0, 2.04, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.35, 0.1, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
      </group>

      {/* Water Pump */}
      <WaterPump pumpON={pumpON} isOnline={isOnline} />

      {/* Pipe from Tank to Pump */}
      <mesh position={[-6.05, 0.3, -3.35]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 1.5, 10]} />
        <meshStandardMaterial color={pipeColor} metalness={0.3} roughness={0.4} />
      </mesh>

      {/* Pipe from Pump to Manifold */}
      <mesh position={[-5.55, 0.3, -2.5]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.7, 10]} />
        <meshStandardMaterial color={pipeColor} metalness={0.3} roughness={0.4} />
      </mesh>

      {/* Vertical Riser */}
      <mesh position={[-5.2, 0.52, -2.5]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.5, 10]} />
        <meshStandardMaterial color={pipeColor} metalness={0.3} roughness={0.4} />
      </mesh>

      {/* Main Distribution Manifold */}
      <mesh position={[-5.2, 0.75, 0.1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 5.3, 10]} />
        <meshStandardMaterial color={pipeColor} metalness={0.3} roughness={0.4} />
      </mesh>

      {/* Lateral Irrigation Lines over each Crop Bed */}
      {bedZPositions.map((zPos, idx) => (
        <mesh
          key={idx}
          position={[-2.2, 0.75, zPos]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.035, 0.035, 6.0, 10]} />
          <meshStandardMaterial
            color={pipeColor}
            transparent
            opacity={0.85}
            roughness={0.3}
          />
        </mesh>
      ))}

      {/* Animated Water Flow & Droplets */}
      <WaterFlowAnimation active={pumpON && isOnline} />
    </group>
  );
};


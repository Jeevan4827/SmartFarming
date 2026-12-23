import React from 'react';
import { VentilationFan } from './VentilationFan';
import { AirflowAnimation } from './AirflowAnimation';

interface GreenhouseProps {
  fanON: boolean;
  isOnline: boolean;
}

export const Greenhouse: React.FC<GreenhouseProps> = ({ fanON, isOnline }) => {
  return (
    <group position={[3.6, 0, -0.4]}>
      {/* Concrete/Stone Base */}
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.4, 0.16, 4.2]} />
        <meshStandardMaterial color="#475569" roughness={0.85} />
      </mesh>

      {/* Interior Raised Planter Beds */}
      {[-0.85, 0.85].map((xPos, idx) => (
        <group key={idx} position={[xPos, 0.25, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.9, 0.22, 3.2]} />
            <meshStandardMaterial color="#3b2618" roughness={0.9} />
          </mesh>
          {/* Interior Seedlings */}
          {[-1.1, -0.55, 0, 0.55, 1.1].map((zPos, sIdx) => (
            <mesh key={sIdx} position={[0, 0.22, zPos]} castShadow>
              <sphereGeometry args={[0.14, 8, 6]} />
              <meshStandardMaterial color="#4ade80" roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Glass Walls */}
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[3.2, 2.0, 4.0]} />
        <meshPhysicalMaterial
          color="#d1fae5"
          transparent
          opacity={0.22}
          roughness={0.1}
          metalness={0.1}
          depthWrite={false}
        />
      </mesh>

      {/* Structural Frame Pillars */}
      {[
        [-1.6, -2.0],
        [1.6, -2.0],
        [-1.6, 2.0],
        [1.6, 2.0],
        [-1.6, 0],
        [1.6, 0],
      ].map(([x, z], idx) => (
        <mesh key={idx} position={[x, 1.15, z]} castShadow>
          <boxGeometry args={[0.08, 2.05, 0.08]} />
          <meshStandardMaterial color="#1e3a2f" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}

      {/* Pitched Roof */}
      <mesh position={[-0.82, 2.48, 0]} rotation={[0, 0, Math.PI / 6]} castShadow>
        <boxGeometry args={[1.9, 0.06, 4.1]} />
        <meshPhysicalMaterial
          color="#d1fae5"
          transparent
          opacity={0.28}
          roughness={0.1}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0.82, 2.48, 0]} rotation={[0, 0, -Math.PI / 6]} castShadow>
        <boxGeometry args={[1.9, 0.06, 4.1]} />
        <meshPhysicalMaterial
          color="#d1fae5"
          transparent
          opacity={0.28}
          roughness={0.1}
          depthWrite={false}
        />
      </mesh>

      {/* Roof Ridge Beam */}
      <mesh position={[0, 2.93, 0]} castShadow>
        <boxGeometry args={[0.1, 0.1, 4.12]} />
        <meshStandardMaterial color="#1e3a2f" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Ventilation Fan & Airflow */}
      <VentilationFan fanON={fanON} isOnline={isOnline} />
      <AirflowAnimation active={fanON && isOnline} />
    </group>
  );
};


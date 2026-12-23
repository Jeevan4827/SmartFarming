import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { FarmSensorPayload } from '../../types/farm';
import { CropField } from './CropField';
import { SoilMoistureIndicator } from './SoilMoistureIndicator';
import { IrrigationSystem } from './IrrigationSystem';
import { Greenhouse } from './Greenhouse';

interface FarmScene3DProps {
  data: FarmSensorPayload | null;
  isOnline: boolean;
}

const Tree: React.FC<{ position: [number, number, number]; scale?: number }> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.55, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.16, 1.1, 8]} />
      <meshStandardMaterial color="#5c3a21" roughness={0.9} />
    </mesh>
    <mesh position={[0, 1.4, 0]} castShadow>
      <coneGeometry args={[0.7, 1.3, 8]} />
      <meshStandardMaterial color="#255c2e" roughness={0.8} />
    </mesh>
    <mesh position={[0, 2.0, 0]} castShadow>
      <coneGeometry args={[0.5, 1.0, 8]} />
      <meshStandardMaterial color="#2e7038" roughness={0.8} />
    </mesh>
  </group>
);

const WeatherStation: React.FC<{
  temperature: number;
  humidity: number;
  isOnline: boolean;
}> = ({ temperature, isOnline }) => {
  const tempColor = !isOnline
    ? '#6b7280'
    : temperature >= 32
    ? '#ef4444'
    : temperature >= 30
    ? '#f97316'
    : '#22c55e';

  const humColor = !isOnline ? '#6b7280' : '#38bdf8';

  return (
    <group position={[4.5, 0, 3.3]}>
      {/* Pole */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.05, 1.8, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Sensor Box */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[0.42, 0.32, 0.22]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </mesh>
      {/* Temperature Indicator Bar */}
      <mesh position={[-0.1, 1.5, 0.12]}>
        <boxGeometry args={[0.08, 0.18, 0.02]} />
        <meshStandardMaterial
          color={tempColor}
          emissive={tempColor}
          emissiveIntensity={isOnline ? 1.4 : 0.1}
        />
      </mesh>
      {/* Humidity Indicator Bar */}
      <mesh position={[0.1, 1.5, 0.12]}>
        <boxGeometry args={[0.08, 0.18, 0.02]} />
        <meshStandardMaterial
          color={humColor}
          emissive={humColor}
          emissiveIntensity={isOnline ? 1.4 : 0.1}
        />
      </mesh>
      {/* Anemometer / Top Cap */}
      <mesh position={[0, 1.82, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 0.04, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  );
};

export const FarmScene3D: React.FC<FarmScene3DProps> = ({ data, isOnline }) => {
  const soilStatus = data?.soilStatus ?? 'MOIST';
  const pumpON = data?.pumpON ?? false;
  const fanON = data?.fanON ?? false;
  const temperature = data?.temperature ?? 26;
  const humidity = data?.humidity ?? 60;

  return (
    <div className="w-full h-full min-h-[420px] rounded-xl overflow-hidden bg-[#0a120f] border border-emerald-950/60 relative">
      <Canvas
        shadows
        camera={{ position: [10.5, 8.5, 11.5], fov: 38 }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#0b1410']} />
        <fog attach="fog" args={['#0b1410', 20, 42]} />

        {/* Lighting */}
        <ambientLight intensity={0.45} />
        <hemisphereLight args={['#d8f3dc', '#1b2e22', 0.55]} />
        <directionalLight
          position={[10, 14, 8]}
          intensity={1.35}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={1}
          shadow-camera-far={35}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
        />

        {/* Ground Base */}
        <mesh position={[0, -0.15, 0]} receiveShadow>
          <boxGeometry args={[16, 0.3, 12]} />
          <meshStandardMaterial color="#234229" roughness={0.95} />
        </mesh>

        {/* Gravel Pathway */}
        <mesh position={[1.35, 0.01, 0.5]} receiveShadow>
          <boxGeometry args={[0.9, 0.02, 10.5]} />
          <meshStandardMaterial color="#646966" roughness={0.95} />
        </mesh>

        {/* Crop Field & Soil Moisture Probe */}
        <CropField soilStatus={soilStatus} pumpON={pumpON} isOnline={isOnline} />
        <SoilMoistureIndicator soilStatus={soilStatus} isOnline={isOnline} />

        {/* Irrigation System */}
        <IrrigationSystem pumpON={pumpON} isOnline={isOnline} />

        {/* Greenhouse & Ventilation */}
        <Greenhouse fanON={fanON} isOnline={isOnline} />

        {/* Weather Station */}
        <WeatherStation
          temperature={temperature}
          humidity={humidity}
          isOnline={isOnline}
        />

        {/* Surrounding Trees */}
        <Tree position={[-6.8, 0, 4.4]} scale={1.1} />
        <Tree position={[-5.4, 0, 4.9]} scale={0.85} />
        <Tree position={[6.5, 0, -4.3]} scale={1.15} />
        <Tree position={[6.8, 0, 4.2]} scale={0.95} />

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          minDistance={7}
          maxDistance={24}
          maxPolarAngle={Math.PI / 2 - 0.08}
          target={[0, 0.6, 0]}
        />
      </Canvas>
    </div>
  );
};

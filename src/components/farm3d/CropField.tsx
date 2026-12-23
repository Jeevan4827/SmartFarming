import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { SoilStatus } from '../../types/farm';

interface CropFieldProps {
  soilStatus: SoilStatus;
  pumpON: boolean;
  isOnline: boolean;
}

const DRY_SOIL_COLOR = new THREE.Color('#8c6b48');
const MOIST_SOIL_COLOR = new THREE.Color('#352214');
const OFFLINE_SOIL_COLOR = new THREE.Color('#5a524a');

export const CropField: React.FC<CropFieldProps> = ({ soilStatus, pumpON, isOnline }) => {
  const soilMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  const targetColor = useMemo(() => {
    if (!isOnline) return OFFLINE_SOIL_COLOR;
    return soilStatus === 'DRY' && !pumpON ? DRY_SOIL_COLOR : MOIST_SOIL_COLOR;
  }, [soilStatus, pumpON, isOnline]);

  useFrame((_, delta) => {
    const speed = pumpON ? 1.8 : 0.9;
    soilMatRefs.current.forEach((mat) => {
      if (mat) {
        mat.color.lerp(targetColor, Math.min(1, delta * speed));
      }
    });
  });

  const bedZPositions = [-2.2, 0, 2.2];
  const plantXPositions = [-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4];

  return (
    <group position={[-2.2, 0, 0.4]}>
      {bedZPositions.map((zPos, bedIdx) => (
        <group key={bedIdx} position={[0, 0, zPos]}>
          {/* Wooden raised bed frame */}
          <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.8, 0.28, 1.55]} />
            <meshStandardMaterial color="#5c3d24" roughness={0.9} />
          </mesh>

          {/* Soil bed */}
          <mesh position={[0, 0.26, 0]} receiveShadow>
            <boxGeometry args={[5.55, 0.1, 1.32]} />
            <meshStandardMaterial
              ref={(el) => {
                soilMatRefs.current[bedIdx] = el;
              }}
              color={soilStatus === 'DRY' ? '#8c6b48' : '#352214'}
              roughness={0.95}
              metalness={0.02}
            />
          </mesh>

          {/* Crop rows */}
          {plantXPositions.map((xPos, pIdx) => (
            <group key={pIdx} position={[xPos, 0.31, 0]}>
              {[-0.32, 0.32].map((zOffset, rowIdx) => (
                <group key={rowIdx} position={[0, 0, zOffset]}>
                  {/* Stem */}
                  <mesh position={[0, 0.16, 0]} castShadow>
                    <cylinderGeometry args={[0.025, 0.035, 0.32, 6]} />
                    <meshStandardMaterial color="#2f6e31" roughness={0.8} />
                  </mesh>
                  {/* Leaf cluster */}
                  <mesh position={[0.07, 0.28, 0]} rotation={[0, 0, -0.4]} castShadow>
                    <sphereGeometry args={[0.11, 8, 6]} />
                    <meshStandardMaterial
                      color={bedIdx === 1 ? '#3b8c3e' : '#46a049'}
                      roughness={0.75}
                    />
                  </mesh>
                  <mesh position={[-0.07, 0.26, 0.04]} rotation={[0.2, 0, 0.4]} castShadow>
                    <sphereGeometry args={[0.1, 8, 6]} />
                    <meshStandardMaterial color="#347d37" roughness={0.75} />
                  </mesh>
                  <mesh position={[0, 0.36, -0.04]} castShadow>
                    <sphereGeometry args={[0.09, 8, 6]} />
                    <meshStandardMaterial color="#52b356" roughness={0.7} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}
        </group>
      ))}
    </group>
  );
};

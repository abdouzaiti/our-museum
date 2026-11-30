import { useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PALETTE } from '../app/GameState';

interface LightingProps {
  isSoftwareGl: boolean;
}

export function Lighting({ isSoftwareGl }: LightingProps) {
  const { scene, gl } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.45;
    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      scene.environment = null;
      envTarget.dispose();
    };
  }, [scene, gl]);

  return (
    <>
      <color attach="background" args={['#1A1512']} />
      <fog attach="fog" args={['#1A1512', 18, 42]} />

      {/* Warm/Cool balanced museum hemisphere fill */}
      <hemisphereLight args={['#ECEEF2', '#8B684A', 0.65]} />

      {/* Primary warm architectural key light */}
      <directionalLight
        position={[5, 11, 4]}
        intensity={1.05}
        color={PALETTE.warmLight}
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-14}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {/* Hallway warm sconces */}
      <pointLight
        position={[0, 2.95, 5.8]}
        intensity={3.2}
        distance={8.5}
        decay={1.8}
        color={PALETTE.warmLight}
      />
      <pointLight
        position={[0, 2.95, 2.0]}
        intensity={3.0}
        distance={7.5}
        decay={1.8}
        color={PALETTE.warmLight}
      />

      {/* Main Museum warm gallery pools */}
      <pointLight
        position={[0, 4.1, -4.5]}
        intensity={7.5}
        distance={14}
        decay={1.6}
        color={PALETTE.warmLight}
      />
      <pointLight
        position={[-4.5, 4.1, -10]}
        intensity={6.0}
        distance={12}
        decay={1.6}
        color={PALETTE.warmLight}
      />
      <pointLight
        position={[4.5, 4.1, -10]}
        intensity={6.0}
        distance={12}
        decay={1.6}
        color={PALETTE.warmLight}
      />
      <pointLight
        position={[0, 4.1, -15.5]}
        intensity={7.0}
        distance={14}
        decay={1.6}
        color={PALETTE.warmLight}
      />
    </>
  );
}

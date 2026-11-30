import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { HALLWAY_DIMS, MUSEUM_DIMS } from '../app/GameState';
import {
  createWoodFloorTextures,
  disposePBRTextureSet,
} from '../utils/proceduralTextures';

export function MuseumFloor() {
  const { gl } = useThree();
  const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), 8);

  const hallwayWood = useMemo(
    () => createWoodFloorTextures(2, 4.5, maxAniso),
    [maxAniso],
  );
  const museumWood = useMemo(
    () => createWoodFloorTextures(7, 10, maxAniso),
    [maxAniso],
  );

  useEffect(() => {
    return () => {
      disposePBRTextureSet(hallwayWood);
      disposePBRTextureSet(museumWood);
    };
  }, [hallwayWood, museumWood]);

  return (
    <RigidBody type="fixed" colliders={false} friction={1}>
      {/* Hallway floor (Z: 0 to 8.5) */}
      <mesh
        position={[0, -0.05, HALLWAY_DIMS.length / 2]}
        receiveShadow
      >
        <boxGeometry args={[HALLWAY_DIMS.width, 0.1, HALLWAY_DIMS.length]} />
        <meshStandardMaterial
          map={hallwayWood.map}
          normalMap={hallwayWood.normalMap}
          roughnessMap={hallwayWood.roughnessMap}
          roughness={0.85}
          metalness={0.04}
        />
      </mesh>
      <CuboidCollider
        args={[HALLWAY_DIMS.width / 2, 0.1, HALLWAY_DIMS.length / 2]}
        position={[0, -0.1, HALLWAY_DIMS.length / 2]}
      />

      {/* Main Museum floor (Z: 0 to -20) */}
      <mesh
        position={[0, -0.05, -MUSEUM_DIMS.length / 2]}
        receiveShadow
      >
        <boxGeometry args={[MUSEUM_DIMS.width, 0.1, MUSEUM_DIMS.length]} />
        <meshStandardMaterial
          map={museumWood.map}
          normalMap={museumWood.normalMap}
          roughnessMap={museumWood.roughnessMap}
          roughness={0.82}
          metalness={0.04}
        />
      </mesh>
      <CuboidCollider
        args={[MUSEUM_DIMS.width / 2, 0.1, MUSEUM_DIMS.length / 2]}
        position={[0, -0.1, -MUSEUM_DIMS.length / 2]}
      />
    </RigidBody>
  );
}

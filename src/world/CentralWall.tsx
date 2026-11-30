import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { CENTRAL_WALL_DIMS, PALETTE } from '../app/GameState';
import {
  createDarkWalnutTextures,
  createPlasterWallTextures,
  disposePBRTextureSet,
} from '../utils/proceduralTextures';

export function CentralWall() {
  const { gl } = useThree();
  const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), 8);

  const plaster = useMemo(
    () => createPlasterWallTextures(3, 1.5, maxAniso),
    [maxAniso],
  );
  const walnut = useMemo(
    () => createDarkWalnutTextures(2, 1, maxAniso),
    [maxAniso],
  );

  useEffect(() => {
    return () => {
      disposePBRTextureSet(plaster);
      disposePBRTextureSet(walnut);
    };
  }, [plaster, walnut]);

  const { length, width, height, center } = CENTRAL_WALL_DIMS;

  return (
    <RigidBody type="fixed" colliders={false} position={center}>
      {/* Solid 7m x 3m x 2m freestanding rectangular exhibition partition */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[length, height, width]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          roughnessMap={plaster.roughnessMap}
          roughness={0.9}
          metalness={0}
        />
      </mesh>

      {/* Dark walnut base plinth */}
      <mesh position={[0, -height / 2 + 0.09, 0]}>
        <boxGeometry args={[length + 0.06, 0.18, width + 0.06]} />
        <meshStandardMaterial
          map={walnut.map}
          normalMap={walnut.normalMap}
          roughness={0.55}
        />
      </mesh>

      {/* Dark walnut architectural cap molding */}
      <mesh position={[0, height / 2 + 0.04, 0]}>
        <boxGeometry args={[length + 0.08, 0.08, width + 0.08]} />
        <meshStandardMaterial
          color={PALETTE.darkWood}
          roughness={0.52}
          metalness={0.05}
        />
      </mesh>

      {/* Exact physics collider */}
      <CuboidCollider args={[length / 2 + 0.04, height / 2, width / 2 + 0.04]} />
    </RigidBody>
  );
}

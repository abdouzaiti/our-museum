import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import {
  DOOR_DIMS,
  HALLWAY_DIMS,
  MUSEUM_DIMS,
  PALETTE,
} from '../app/GameState';
import {
  createDarkWalnutTextures,
  createPlasterWallTextures,
  disposePBRTextureSet,
} from '../utils/proceduralTextures';

export function ExteriorWalls() {
  const { gl } = useThree();
  const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), 8);

  const plaster = useMemo(
    () => createPlasterWallTextures(5, 2, maxAniso),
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

  const wt = MUSEUM_DIMS.wallThickness;
  const mh = MUSEUM_DIMS.height;
  const ml = MUSEUM_DIMS.length;
  const mw = MUSEUM_DIMS.width;

  const hh = HALLWAY_DIMS.height;
  const hl = HALLWAY_DIMS.length;
  const hw = HALLWAY_DIMS.width;

  const sideWallWidth = (mw - DOOR_DIMS.openingWidth) / 2; // (14 - 2.4)/2 = 5.8
  const sideWallCenterX = DOOR_DIMS.openingWidth / 2 + sideWallWidth / 2; // 1.2 + 2.9 = 4.1
  const lintelHeight = mh - DOOR_DIMS.openingHeight; // 4.5 - 2.8 = 1.7
  const lintelCenterY = DOOR_DIMS.openingHeight + lintelHeight / 2;

  return (
    <RigidBody type="fixed" colliders={false}>
      {/* ==================== HALLWAY WALLS ==================== */}
      {/* Hallway West Wall (X = -1.8) */}
      <mesh
        position={[-hw / 2 - wt / 2, hh / 2, hl / 2]}
        receiveShadow
      >
        <boxGeometry args={[wt, hh, hl]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          roughnessMap={plaster.roughnessMap}
          roughness={0.92}
        />
      </mesh>
      <CuboidCollider
        args={[wt / 2, hh / 2, hl / 2]}
        position={[-hw / 2 - wt / 2, hh / 2, hl / 2]}
      />
      {/* Hallway West Walnut Baseboard */}
      <mesh position={[-hw / 2 + 0.02, 0.09, hl / 2]}>
        <boxGeometry args={[0.04, 0.18, hl]} />
        <meshStandardMaterial
          map={walnut.map}
          normalMap={walnut.normalMap}
          roughness={0.55}
        />
      </mesh>

      {/* Hallway East Wall (X = +1.8) */}
      <mesh
        position={[hw / 2 + wt / 2, hh / 2, hl / 2]}
        receiveShadow
      >
        <boxGeometry args={[wt, hh, hl]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          roughnessMap={plaster.roughnessMap}
          roughness={0.92}
        />
      </mesh>
      <CuboidCollider
        args={[wt / 2, hh / 2, hl / 2]}
        position={[hw / 2 + wt / 2, hh / 2, hl / 2]}
      />
      {/* Hallway East Walnut Baseboard */}
      <mesh position={[hw / 2 - 0.02, 0.09, hl / 2]}>
        <boxGeometry args={[0.04, 0.18, hl]} />
        <meshStandardMaterial
          map={walnut.map}
          normalMap={walnut.normalMap}
          roughness={0.55}
        />
      </mesh>

      {/* Hallway South Back Wall (Z = 8.5) */}
      <mesh
        position={[0, hh / 2, hl + wt / 2]}
        receiveShadow
      >
        <boxGeometry args={[hw + wt * 2, hh, wt]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          roughnessMap={plaster.roughnessMap}
          roughness={0.92}
        />
      </mesh>
      <CuboidCollider
        args={[(hw + wt * 2) / 2, hh / 2, wt / 2]}
        position={[0, hh / 2, hl + wt / 2]}
      />
      <mesh position={[0, 0.09, hl - 0.02]}>
        <boxGeometry args={[hw, 0.18, 0.04]} />
        <meshStandardMaterial
          map={walnut.map}
          normalMap={walnut.normalMap}
          roughness={0.55}
        />
      </mesh>

      {/* ==================== MUSEUM PERIMETER WALLS ==================== */}
      {/* North Wall (Z = -20) */}
      <mesh
        position={[0, mh / 2, -ml - wt / 2]}
        receiveShadow
      >
        <boxGeometry args={[mw + wt * 2, mh, wt]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          roughnessMap={plaster.roughnessMap}
          roughness={0.92}
        />
      </mesh>
      <CuboidCollider
        args={[(mw + wt * 2) / 2, mh / 2, wt / 2]}
        position={[0, mh / 2, -ml - wt / 2]}
      />
      <mesh position={[0, 0.1, -ml + 0.025]}>
        <boxGeometry args={[mw, 0.2, 0.05]} />
        <meshStandardMaterial map={walnut.map} roughness={0.55} />
      </mesh>
      <mesh position={[0, mh - 0.07, -ml + 0.03]}>
        <boxGeometry args={[mw, 0.14, 0.06]} />
        <meshStandardMaterial color={PALETTE.darkWood} roughness={0.55} />
      </mesh>

      {/* West Wall (X = -7) */}
      <mesh
        position={[-mw / 2 - wt / 2, mh / 2, -ml / 2]}
        receiveShadow
      >
        <boxGeometry args={[wt, mh, ml]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          roughnessMap={plaster.roughnessMap}
          roughness={0.92}
        />
      </mesh>
      <CuboidCollider
        args={[wt / 2, mh / 2, ml / 2]}
        position={[-mw / 2 - wt / 2, mh / 2, -ml / 2]}
      />
      <mesh position={[-mw / 2 + 0.025, 0.1, -ml / 2]}>
        <boxGeometry args={[0.05, 0.2, ml]} />
        <meshStandardMaterial map={walnut.map} roughness={0.55} />
      </mesh>
      <mesh position={[-mw / 2 + 0.03, mh - 0.07, -ml / 2]}>
        <boxGeometry args={[0.06, 0.14, ml]} />
        <meshStandardMaterial color={PALETTE.darkWood} roughness={0.55} />
      </mesh>

      {/* East Wall (X = +7) */}
      <mesh
        position={[mw / 2 + wt / 2, mh / 2, -ml / 2]}
        receiveShadow
      >
        <boxGeometry args={[wt, mh, ml]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          roughnessMap={plaster.roughnessMap}
          roughness={0.92}
        />
      </mesh>
      <CuboidCollider
        args={[wt / 2, mh / 2, ml / 2]}
        position={[mw / 2 + wt / 2, mh / 2, -ml / 2]}
      />
      <mesh position={[mw / 2 - 0.025, 0.1, -ml / 2]}>
        <boxGeometry args={[0.05, 0.2, ml]} />
        <meshStandardMaterial map={walnut.map} roughness={0.55} />
      </mesh>
      <mesh position={[mw / 2 - 0.03, mh - 0.07, -ml / 2]}>
        <boxGeometry args={[0.06, 0.14, ml]} />
        <meshStandardMaterial color={PALETTE.darkWood} roughness={0.55} />
      </mesh>

      {/* South Wall Left Segment (Z = 0, X: -7 to -1.2) */}
      <mesh
        position={[-sideWallCenterX, mh / 2, 0]}
        receiveShadow
      >
        <boxGeometry args={[sideWallWidth, mh, wt]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          roughnessMap={plaster.roughnessMap}
          roughness={0.92}
        />
      </mesh>
      <CuboidCollider
        args={[sideWallWidth / 2, mh / 2, wt / 2]}
        position={[-sideWallCenterX, mh / 2, 0]}
      />
      <mesh position={[-sideWallCenterX, 0.1, -wt / 2 - 0.02]}>
        <boxGeometry args={[sideWallWidth, 0.2, 0.04]} />
        <meshStandardMaterial map={walnut.map} roughness={0.55} />
      </mesh>

      {/* South Wall Right Segment (Z = 0, X: +1.2 to +7) */}
      <mesh
        position={[sideWallCenterX, mh / 2, 0]}
        receiveShadow
      >
        <boxGeometry args={[sideWallWidth, mh, wt]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          roughnessMap={plaster.roughnessMap}
          roughness={0.92}
        />
      </mesh>
      <CuboidCollider
        args={[sideWallWidth / 2, mh / 2, wt / 2]}
        position={[sideWallCenterX, mh / 2, 0]}
      />
      <mesh position={[sideWallCenterX, 0.1, -wt / 2 - 0.02]}>
        <boxGeometry args={[sideWallWidth, 0.2, 0.04]} />
        <meshStandardMaterial map={walnut.map} roughness={0.55} />
      </mesh>

      {/* South Wall Upper Lintel above Double Door (X: -1.2 to +1.2, Y: 2.8 to 4.5) */}
      <mesh position={[0, lintelCenterY, 0]} receiveShadow>
        <boxGeometry args={[DOOR_DIMS.openingWidth, lintelHeight, wt]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          roughnessMap={plaster.roughnessMap}
          roughness={0.92}
        />
      </mesh>
      <CuboidCollider
        args={[DOOR_DIMS.openingWidth / 2, lintelHeight / 2, wt / 2]}
        position={[0, lintelCenterY, 0]}
      />
    </RigidBody>
  );
}

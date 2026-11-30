import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { PALETTE } from '../app/GameState';
import type { FramePlacement } from '../data/frameLayout';
import {
  createDarkWalnutTextures,
  disposePBRTextureSet,
} from '../utils/proceduralTextures';

interface PhotoFrameProps {
  placement: FramePlacement;
  walnutMaterial: THREE.MeshStandardMaterial;
  innerStepMaterial: THREE.MeshStandardMaterial;
  brassMaterial: THREE.MeshStandardMaterial;
  matBoardMaterial: THREE.MeshStandardMaterial;
  emptyCanvasMaterial: THREE.MeshStandardMaterial;
}

function SingleVintageFrame({
  placement,
  walnutMaterial,
  innerStepMaterial,
  brassMaterial,
  matBoardMaterial,
  emptyCanvasMaterial,
}: PhotoFrameProps) {
  const { width, height, position, rotation } = placement;

  // Frame architectural proportions
  const outerBorder = 0.085;
  const depth = 0.065;
  const stepWidth = 0.024;
  const brassLip = 0.012;
  const matPadding = 0.095;

  const innerW = width - outerBorder * 2;
  const innerH = height - outerBorder * 2;

  const canvasW = Math.max(0.2, innerW - matPadding * 2);
  const canvasH = Math.max(0.2, innerH - matPadding * 2);

  return (
    <group position={position} rotation={rotation}>
      {/* ==================== 1. OUTER WALNUT MOLDING (4-PIECE BEVELED BORDER) ==================== */}
      {/* Top bar */}
      <mesh
        position={[0, height / 2 - outerBorder / 2, depth / 2]}
        material={walnutMaterial}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, outerBorder, depth]} />
      </mesh>
      {/* Bottom bar */}
      <mesh
        position={[0, -height / 2 + outerBorder / 2, depth / 2]}
        material={walnutMaterial}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, outerBorder, depth]} />
      </mesh>
      {/* Left bar */}
      <mesh
        position={[-width / 2 + outerBorder / 2, 0, depth / 2]}
        material={walnutMaterial}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[outerBorder, innerH, depth]} />
      </mesh>
      {/* Right bar */}
      <mesh
        position={[width / 2 - outerBorder / 2, 0, depth / 2]}
        material={walnutMaterial}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[outerBorder, innerH, depth]} />
      </mesh>

      {/* ==================== 2. CARVED INNER STEPPED WOOD MOLDING ==================== */}
      <mesh
        position={[0, innerH / 2 - stepWidth / 2, depth * 0.38]}
        material={innerStepMaterial}
      >
        <boxGeometry args={[innerW, stepWidth, depth * 0.72]} />
      </mesh>
      <mesh
        position={[0, -innerH / 2 + stepWidth / 2, depth * 0.38]}
        material={innerStepMaterial}
      >
        <boxGeometry args={[innerW, stepWidth, depth * 0.72]} />
      </mesh>
      <mesh
        position={[-innerW / 2 + stepWidth / 2, 0, depth * 0.38]}
        material={innerStepMaterial}
      >
        <boxGeometry args={[stepWidth, innerH - stepWidth * 2, depth * 0.72]} />
      </mesh>
      <mesh
        position={[innerW / 2 - stepWidth / 2, 0, depth * 0.38]}
        material={innerStepMaterial}
      >
        <boxGeometry args={[stepWidth, innerH - stepWidth * 2, depth * 0.72]} />
      </mesh>

      {/* ==================== 3. ANTIQUE BRASS INNER FILLET TRIM ==================== */}
      <mesh
        position={[
          0,
          innerH / 2 - stepWidth - brassLip / 2,
          depth * 0.28,
        ]}
        material={brassMaterial}
      >
        <boxGeometry args={[innerW - stepWidth * 2, brassLip, 0.018]} />
      </mesh>
      <mesh
        position={[
          0,
          -innerH / 2 + stepWidth + brassLip / 2,
          depth * 0.28,
        ]}
        material={brassMaterial}
      >
        <boxGeometry args={[innerW - stepWidth * 2, brassLip, 0.018]} />
      </mesh>
      <mesh
        position={[
          -innerW / 2 + stepWidth + brassLip / 2,
          0,
          depth * 0.28,
        ]}
        material={brassMaterial}
      >
        <boxGeometry
          args={[brassLip, innerH - (stepWidth + brassLip) * 2, 0.018]}
        />
      </mesh>
      <mesh
        position={[
          innerW / 2 - stepWidth - brassLip / 2,
          0,
          depth * 0.28,
        ]}
        material={brassMaterial}
      >
        <boxGeometry
          args={[brassLip, innerH - (stepWidth + brassLip) * 2, 0.018]}
        />
      </mesh>

      {/* ==================== 4. ARCHIVAL MAT BOARD & EMPTY RECESSED CANVAS ==================== */}
      {/* Archival cream passe-partout backing */}
      <mesh position={[0, 0, 0.012]} material={matBoardMaterial} receiveShadow>
        <boxGeometry args={[innerW - stepWidth * 2, innerH - stepWidth * 2, 0.01]} />
      </mesh>

      {/* Subtle inner mat cutout bevel around empty canvas */}
      <mesh position={[0, 0, 0.016]} material={innerStepMaterial}>
        <boxGeometry args={[canvasW + 0.014, canvasH + 0.014, 0.004]} />
      </mesh>

      {/* Empty recessed archival linen/paper surface */}
      <mesh position={[0, 0, 0.019]} material={emptyCanvasMaterial} receiveShadow>
        <boxGeometry args={[canvasW, canvasH, 0.005]} />
      </mesh>

      {/* ==================== 5. VINTAGE BRASS MUSEUM PLAQUE ==================== */}
      <mesh
        position={[0, -height / 2 - 0.08, 0.008]}
        material={brassMaterial}
      >
        <boxGeometry args={[0.24, 0.055, 0.01]} />
      </mesh>
    </group>
  );
}

interface VintageFramesProps {
  placements: FramePlacement[];
}

export function VintageFrames({ placements }: VintageFramesProps) {
  const { gl } = useThree();
  const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), 8);

  const walnutTextures = useMemo(
    () => createDarkWalnutTextures(1, 1, maxAniso),
    [maxAniso],
  );

  const materials = useMemo(() => {
    const walnutMat = new THREE.MeshStandardMaterial({
      map: walnutTextures.map,
      normalMap: walnutTextures.normalMap,
      roughnessMap: walnutTextures.roughnessMap,
      color: '#634330',
      roughness: 0.48,
      metalness: 0.06,
    });

    const innerStepMat = new THREE.MeshStandardMaterial({
      color: '#3A2519',
      roughness: 0.56,
      metalness: 0.04,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: PALETTE.brass,
      metalness: 0.88,
      roughness: 0.28,
    });

    const matBoardMat = new THREE.MeshStandardMaterial({
      color: '#F2EDE4',
      roughness: 0.94,
      metalness: 0,
    });

    const emptyCanvasMat = new THREE.MeshStandardMaterial({
      color: '#E5DFD3',
      roughness: 0.96,
      metalness: 0,
    });

    return {
      walnutMat,
      innerStepMat,
      brassMat,
      matBoardMat,
      emptyCanvasMat,
    };
  }, [walnutTextures]);

  useEffect(() => {
    return () => {
      disposePBRTextureSet(walnutTextures);
      materials.walnutMat.dispose();
      materials.innerStepMat.dispose();
      materials.brassMat.dispose();
      materials.matBoardMat.dispose();
      materials.emptyCanvasMat.dispose();
    };
  }, [walnutTextures, materials]);

  return (
    <group name="vintage-museum-frames">
      {placements.map((placement) => (
        <SingleVintageFrame
          key={placement.id}
          placement={placement}
          walnutMaterial={materials.walnutMat}
          innerStepMaterial={materials.innerStepMat}
          brassMaterial={materials.brassMat}
          matBoardMaterial={materials.matBoardMat}
          emptyCanvasMaterial={materials.emptyCanvasMat}
        />
      ))}
    </group>
  );
}

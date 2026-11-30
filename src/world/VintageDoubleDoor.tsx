import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import gsap from 'gsap';
import { DOOR_DIMS, PALETTE } from '../app/GameState';
import { useGameStore } from '../stores/gameStore';
import {
  createDarkWalnutTextures,
  disposePBRTextureSet,
} from '../utils/proceduralTextures';
import { soundEffects } from '../utils/soundEffects';

interface DoorLeafProps {
  side: 'left' | 'right';
  walnutTextures: ReturnType<typeof createDarkWalnutTextures>;
  handleRef: React.RefObject<THREE.Group | null>;
  onInteract: () => void;
}

function DoorLeaf({
  side,
  walnutTextures,
  handleRef,
  onInteract,
}: DoorLeafProps) {
  const isLeft = side === 'left';
  const dir = isLeft ? 1 : -1;
  const w = DOOR_DIMS.leafWidth;
  const h = DOOR_DIMS.leafHeight;
  const t = DOOR_DIMS.leafThickness;

  // Offset leaf center from hinge pivot
  const centerX = dir * (w / 2);
  const handleX = dir * (w - 0.14);

  return (
    <group position={[centerX, h / 2, 0]}>
      {/* Main solid walnut leaf body */}
      <mesh
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onInteract();
        }}
      >
        <boxGeometry args={[w, h, t]} />
        <meshStandardMaterial
          map={walnutTextures.map}
          normalMap={walnutTextures.normalMap}
          roughnessMap={walnutTextures.roughnessMap}
          roughness={0.58}
          metalness={0.05}
        />
      </mesh>

      {/* Raised decorative moldings (front hallway & back museum faces) */}
      {[0.65, 1.85].map((panelY, idx) => {
        const panelH = idx === 0 ? 0.85 : 1.05;
        return (
          <group key={panelY} position={[0, panelY - h / 2, 0]}>
            <mesh position={[0, 0, t / 2 + 0.012]}>
              <boxGeometry args={[w - 0.28, panelH, 0.02]} />
              <meshStandardMaterial color="#3B271C" roughness={0.52} />
            </mesh>
            <mesh position={[0, 0, -t / 2 - 0.012]}>
              <boxGeometry args={[w - 0.28, panelH, 0.02]} />
              <meshStandardMaterial color="#3B271C" roughness={0.52} />
            </mesh>
          </group>
        );
      })}

      {/* 3 Antique Brass Barrel Hinges on outer edge */}
      {[-0.95, 0, 0.95].map((hy) => (
        <mesh
          key={hy}
          position={[-dir * (w / 2 - 0.01), hy, -t / 2 - 0.012]}
        >
          <cylinderGeometry args={[0.022, 0.022, 0.14, 12]} />
          <meshStandardMaterial
            color={PALETTE.brass}
            metalness={0.88}
            roughness={0.26}
          />
        </mesh>
      ))}

      {/* Brass Escutcheon & Rotating Lever Handle (both sides) */}
      <group
        position={[handleX - centerX, 1.02 - h / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInteract();
        }}
      >
        {/* Escutcheon backplates */}
        <mesh position={[0, -0.02, t / 2 + 0.008]}>
          <boxGeometry args={[0.06, 0.22, 0.014]} />
          <meshStandardMaterial
            color={PALETTE.brass}
            metalness={0.9}
            roughness={0.24}
          />
        </mesh>
        <mesh position={[0, -0.02, -t / 2 - 0.008]}>
          <boxGeometry args={[0.06, 0.22, 0.014]} />
          <meshStandardMaterial
            color={PALETTE.brass}
            metalness={0.9}
            roughness={0.24}
          />
        </mesh>

        {/* Rotating Handle Assembly */}
        <group ref={handleRef}>
          {/* Spindle */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.014, 0.014, t + 0.11, 12]} />
            <meshStandardMaterial
              color={PALETTE.brass}
              metalness={0.92}
              roughness={0.2}
            />
          </mesh>
          {/* Hallway lever */}
          <mesh position={[-dir * 0.065, 0, t / 2 + 0.055]}>
            <boxGeometry args={[0.14, 0.024, 0.024]} />
            <meshStandardMaterial
              color={PALETTE.brass}
              metalness={0.92}
              roughness={0.22}
            />
          </mesh>
          {/* Museum lever */}
          <mesh position={[-dir * 0.065, 0, -t / 2 - 0.055]}>
            <boxGeometry args={[0.14, 0.024, 0.024]} />
            <meshStandardMaterial
              color={PALETTE.brass}
              metalness={0.92}
              roughness={0.22}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function VintageDoubleDoor() {
  const { gl } = useThree();
  const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), 8);

  const walnut = useMemo(
    () => createDarkWalnutTextures(1, 2, maxAniso),
    [maxAniso],
  );

  useEffect(() => {
    return () => {
      disposePBRTextureSet(walnut);
    };
  }, [walnut]);

  const doorState = useGameStore((s) => s.doorState);
  const triggerDoorOpen = useGameStore((s) => s.triggerDoorOpen);
  const completeDoorOpen = useGameStore((s) => s.completeDoorOpen);
  const activeTarget = useGameStore((s) => s.activeTarget);

  const leftPivotRef = useRef<THREE.Group>(null);
  const rightPivotRef = useRef<THREE.Group>(null);
  const leftHandleRef = useRef<THREE.Group>(null);
  const rightHandleRef = useRef<THREE.Group>(null);

  const isHighlighted = activeTarget?.id === 'entrance-double-door';

  const handleActivate = () => {
    if (doorState === 'closed') {
      triggerDoorOpen();
    }
  };

  useEffect(() => {
    if (doorState !== 'opening') return;
    if (!leftPivotRef.current || !rightPivotRef.current) return;

    soundEffects.playDoorOpen();

    const tl = gsap.timeline({
      onComplete: () => {
        completeDoorOpen();
      },
    });

    // Subtle handle turn first
    if (leftHandleRef.current && rightHandleRef.current) {
      tl.to(
        leftHandleRef.current.rotation,
        { z: 0.42, duration: 0.22, ease: 'power2.out' },
        0,
      );
      tl.to(
        rightHandleRef.current.rotation,
        { z: -0.42, duration: 0.22, ease: 'power2.out' },
        0,
      );
      tl.to(
        [leftHandleRef.current.rotation, rightHandleRef.current.rotation],
        { z: 0, duration: 0.35, ease: 'power2.inOut' },
        0.55,
      );
    }

    // Both door leaves swing outward into the museum (-Z)
    tl.to(
      leftPivotRef.current.rotation,
      {
        y: -Math.PI * 0.52,
        duration: 1.45,
        ease: 'power2.inOut',
      },
      0.16,
    );
    tl.to(
      rightPivotRef.current.rotation,
      {
        y: Math.PI * 0.52,
        duration: 1.45,
        ease: 'power2.inOut',
      },
      0.16,
    );

    return () => {
      tl.kill();
    };
  }, [doorState, completeDoorOpen]);

  // Reset rotations if user restarts back to hallway
  useEffect(() => {
    if (doorState === 'closed') {
      if (leftPivotRef.current) leftPivotRef.current.rotation.y = 0;
      if (rightPivotRef.current) rightPivotRef.current.rotation.y = 0;
      if (leftHandleRef.current) leftHandleRef.current.rotation.z = 0;
      if (rightHandleRef.current) rightHandleRef.current.rotation.z = 0;
    }
  }, [doorState]);

  const halfOpen = DOOR_DIMS.openingWidth / 2; // 1.2
  const fw = DOOR_DIMS.frameWidth;
  const fd = DOOR_DIMS.frameDepth;
  const oh = DOOR_DIMS.openingHeight;

  return (
    <group position={[0, 0, 0]}>
      {/* Dark walnut door frame & architrave */}
      {/* Left jamb */}
      <mesh position={[-halfOpen - fw / 2, oh / 2, 0]} receiveShadow>
        <boxGeometry args={[fw, oh, fd + 0.1]} />
        <meshStandardMaterial map={walnut.map} roughness={0.5} />
      </mesh>
      {/* Right jamb */}
      <mesh position={[halfOpen + fw / 2, oh / 2, 0]} receiveShadow>
        <boxGeometry args={[fw, oh, fd + 0.1]} />
        <meshStandardMaterial map={walnut.map} roughness={0.5} />
      </mesh>
      {/* Top header jamb */}
      <mesh position={[0, oh + fw / 2, 0]} receiveShadow>
        <boxGeometry args={[DOOR_DIMS.openingWidth + fw * 2, fw, fd + 0.12]} />
        <meshStandardMaterial map={walnut.map} roughness={0.5} />
      </mesh>
      {/* Brass threshold plate */}
      <mesh position={[0, 0.008, 0]}>
        <boxGeometry args={[DOOR_DIMS.openingWidth, 0.016, 0.24]} />
        <meshStandardMaterial
          color={PALETTE.brassDark}
          metalness={0.85}
          roughness={0.35}
        />
      </mesh>

      {/* Subtle warm invite rim glow when player is near closed door */}
      {isHighlighted && doorState === 'closed' && (
        <pointLight
          position={[0, 1.4, 0.6]}
          intensity={1.4}
          distance={2.5}
          color={PALETTE.warmLight}
        />
      )}

      {/* Left Door Leaf Pivot (hinged at X = -1.2) */}
      <group ref={leftPivotRef} position={[-halfOpen, 0, -0.02]}>
        <DoorLeaf
          side="left"
          walnutTextures={walnut}
          handleRef={leftHandleRef}
          onInteract={handleActivate}
        />
      </group>

      {/* Right Door Leaf Pivot (hinged at X = +1.2) */}
      <group ref={rightPivotRef} position={[halfOpen, 0, -0.02]}>
        <DoorLeaf
          side="right"
          walnutTextures={walnut}
          handleRef={rightHandleRef}
          onInteract={handleActivate}
        />
      </group>

      {/* Physics blocker while door is closed or still opening */}
      {doorState !== 'open' && (
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider
            args={[halfOpen, oh / 2, 0.12]}
            position={[0, oh / 2, 0]}
          />
        </RigidBody>
      )}
    </group>
  );
}

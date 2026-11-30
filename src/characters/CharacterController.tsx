import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  CapsuleCollider,
  RapierRigidBody,
  RigidBody,
} from '@react-three/rapier';
import {
  canPlayerMoveInState,
  HALLWAY_DIMS,
  PALETTE,
} from '../app/GameState';
import {
  cameraOrbitState,
  playerWorldPos,
} from '../camera/ThirdPersonCamera';
import { playerInputState } from '../controls/KeyboardControls';
import { useGameStore } from '../stores/gameStore';

const _moveDir = new THREE.Vector3();
const _forwardVec = new THREE.Vector3();
const _rightVec = new THREE.Vector3();
const _doorPos = new THREE.Vector3(0, 0, 0);

export function CharacterController() {
  const bodyRef = useRef<RapierRigidBody>(null);
  const visualGroupRef = useRef<THREE.Group>(null);
  const facingYawRef = useRef(0);
  const resetCounter = useGameStore((s) => s.resetCounter);

  // Reset player back to hallway spawn when requested
  useEffect(() => {
    if (!bodyRef.current) return;
    const [sx, sy, sz] = HALLWAY_DIMS.spawnPosition;
    bodyRef.current.setTranslation({ x: sx, y: sy + 0.9, z: sz }, true);
    bodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
    playerWorldPos.set(sx, sy, sz);
    cameraOrbitState.yaw = 0;
    cameraOrbitState.pitch = 0.24;
    facingYawRef.current = 0;
  }, [resetCounter]);

  useFrame((_, delta) => {
    const body = bodyRef.current;
    if (!body) return;

    const dt = Math.min(delta, 0.05);
    const store = useGameStore.getState();
    const canMove = canPlayerMoveInState(store.experienceState);

    const t = body.translation();
    // Capsule center is ~0.88m above ground when standing
    const groundY = Math.max(0, t.y - 0.88);
    playerWorldPos.set(t.x, groundY, t.z);

    // Zone transition detection when walking through open doorway into museum
    if (t.z < -0.7 && store.currentZone === 'hallway') {
      store.markEnteredMuseum();
    } else if (t.z >= 0.3 && store.currentZone === 'museum') {
      store.setCurrentZone('hallway');
    }

    // Proximity check for the closed vintage double door
    if (store.doorState === 'closed' && store.experienceState === 'hallway') {
      const distToDoor = Math.hypot(t.x - _doorPos.x, t.z - _doorPos.z);
      if (distToDoor < 2.6) {
        if (store.activeTarget?.id !== 'entrance-double-door') {
          store.setActiveTarget({
            id: 'entrance-double-door',
            type: 'door',
            label: 'Press E to open',
            distance: distToDoor,
          });
        }
      } else if (store.activeTarget?.id === 'entrance-double-door') {
        store.setActiveTarget(null);
      }
    } else if (store.activeTarget?.id === 'entrance-double-door') {
      store.setActiveTarget(null);
    }

    // Movement calculation relative to camera yaw
    let inputX =
      (playerInputState.right ? 1 : 0) - (playerInputState.left ? 1 : 0);
    let inputZ =
      (playerInputState.backward ? 1 : 0) - (playerInputState.forward ? 1 : 0);

    if (
      Math.abs(playerInputState.joystickX) > 0.05 ||
      Math.abs(playerInputState.joystickY) > 0.05
    ) {
      inputX = playerInputState.joystickX;
      inputZ = -playerInputState.joystickY;
    } else if (playerInputState.handActive) {
      inputX = playerInputState.handX;
      inputZ = -playerInputState.handY;
    }

    const currentVel = body.linvel();

    if (canMove && (Math.abs(inputX) > 0.01 || Math.abs(inputZ) > 0.01)) {
      _forwardVec.set(
        -Math.sin(cameraOrbitState.yaw),
        0,
        -Math.cos(cameraOrbitState.yaw),
      );
      _rightVec.set(
        Math.cos(cameraOrbitState.yaw),
        0,
        -Math.sin(cameraOrbitState.yaw),
      );

      _moveDir
        .set(0, 0, 0)
        .addScaledVector(_forwardVec, -inputZ)
        .addScaledVector(_rightVec, inputX);

      if (_moveDir.lengthSq() > 0.0001) {
        _moveDir.normalize();
      }

      const speed = playerInputState.run ? 4.8 : 2.8;
      body.setLinvel(
        {
          x: _moveDir.x * speed,
          y: currentVel.y,
          z: _moveDir.z * speed,
        },
        true,
      );

      // Smoothly turn character toward movement direction
      const targetYaw = Math.atan2(_moveDir.x, _moveDir.z);
      let angleDiff = targetYaw - facingYawRef.current;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      facingYawRef.current += angleDiff * (1 - Math.exp(-12 * dt));
    } else {
      body.setLinvel(
        {
          x: THREE.MathUtils.damp(currentVel.x, 0, 14, dt),
          y: currentVel.y,
          z: THREE.MathUtils.damp(currentVel.z, 0, 14, dt),
        },
        true,
      );
    }

    if (visualGroupRef.current) {
      visualGroupRef.current.rotation.y = facingYawRef.current;
    }
  });

  const [sx, sy, sz] = HALLWAY_DIMS.spawnPosition;

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      mass={1}
      type="dynamic"
      position={[sx, sy + 0.9, sz]}
      enabledRotations={[false, false, false]}
      linearDamping={0.5}
    >
      <CapsuleCollider args={[0.52, 0.34]} />

      {/* Grounded multi-part visitor placeholder silhouette (upgraded to articulated Girlfriend rig in Milestone 2) */}
      <group ref={visualGroupRef} position={[0, -0.86, 0]}>
        {/* Shoes / base contact */}
        <mesh position={[-0.1, 0.06, 0]} castShadow>
          <boxGeometry args={[0.1, 0.12, 0.2]} />
          <meshStandardMaterial color={PALETTE.darkWood} roughness={0.65} />
        </mesh>
        <mesh position={[0.1, 0.06, 0]} castShadow>
          <boxGeometry args={[0.1, 0.12, 0.2]} />
          <meshStandardMaterial color={PALETTE.darkWood} roughness={0.65} />
        </mesh>
        {/* Flowing skirt/coat lower silhouette */}
        <mesh position={[0, 0.56, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.24, 0.9, 18]} />
          <meshStandardMaterial color="#D8C8B8" roughness={0.8} />
        </mesh>
        {/* Fitted upper torso */}
        <mesh position={[0, 1.15, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.13, 0.38, 18]} />
          <meshStandardMaterial color="#EFE7DC" roughness={0.75} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 1.5, 0]} castShadow>
          <sphereGeometry args={[0.13, 18, 18]} />
          <meshStandardMaterial color="#E6C3A8" roughness={0.62} />
        </mesh>
        {/* Hair */}
        <mesh position={[0, 1.53, -0.02]} castShadow>
          <sphereGeometry args={[0.142, 18, 18]} />
          <meshStandardMaterial color="#3A261B" roughness={0.72} />
        </mesh>
      </group>
    </RigidBody>
  );
}

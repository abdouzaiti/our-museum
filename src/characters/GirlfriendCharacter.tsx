import { Component, type ReactNode, Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { PALETTE } from '../app/GameState';

export interface GirlfriendCharacterProps {
  speedRef: React.MutableRefObject<number>;
  isRunningRef: React.MutableRefObject<boolean>;
  modelUrl?: string;
  targetHeight?: number;
}

interface PivotRig {
  root: THREE.Group;
  leftArmPivot: THREE.Group | null;
  rightArmPivot: THREE.Group | null;
  leftLegPivot: THREE.Group | null;
  rightLegPivot: THREE.Group | null;
  baseY: number;
}

const LEFT_ARM_NAMES = new Set(['Upper arm -1', 'Forearm -1', 'Hand -1']);
const RIGHT_ARM_NAMES = new Set(['Upper arm 1', 'Forearm 1', 'Hand 1']);
const LEFT_LEG_NAMES = new Set([
  'Lower leg -1',
  'Foot -1',
  'Sandal sole -1',
  'Sandal strap -1',
]);
const RIGHT_LEG_NAMES = new Set([
  'Lower leg 1',
  'Foot 1',
  'Sandal sole 1',
  'Sandal strap 1',
]);

function buildPivotedRig(
  sourceScene: THREE.Object3D,
  targetHeight: number,
): PivotRig {
  const cloned = sourceScene.clone(true);

  // Enable shadows and ensure vertex normals exist on all meshes
  cloned.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      if (!mesh.geometry.attributes.normal) {
        mesh.geometry.computeVertexNormals();
      }
      if (
        mesh.material instanceof THREE.MeshStandardMaterial &&
        !mesh.material.map &&
        mesh.material.roughness > 0.9
      ) {
        const clonedMat = mesh.material.clone();
        clonedMat.roughness = 0.74;
        clonedMat.metalness = 0.04;
        mesh.material = clonedMat;
      }
    }
  });

  // Auto-detect Z-up vs Y-up exported GLBs so the character always stands upright
  cloned.updateMatrixWorld(true);
  const sourceBox = new THREE.Box3().setFromObject(cloned);
  const sourceSize = new THREE.Vector3();
  sourceBox.getSize(sourceSize);
  const isZUp = sourceSize.z > sourceSize.y * 1.35;

  const orientationWrapper = new THREE.Group();
  if (isZUp) {
    // Z-up with -Y front -> Y-up with +Z front
    orientationWrapper.rotation.x = -Math.PI / 2;
  }
  orientationWrapper.add(cloned);
  orientationWrapper.updateMatrixWorld(true);

  // Measure full bounds in Y-up space to scale accurately to targetHeight and ground feet at Y=0
  const rawBox = new THREE.Box3().setFromObject(orientationWrapper);
  const rawSize = new THREE.Vector3();
  rawBox.getSize(rawSize);
  const scaleFactor = rawSize.y > 0.01 ? targetHeight / rawSize.y : 1;

  const root = new THREE.Group();
  orientationWrapper.scale.setScalar(scaleFactor);
  orientationWrapper.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(orientationWrapper);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  orientationWrapper.position.set(-center.x, -scaledBox.min.y, -center.z);
  orientationWrapper.updateMatrixWorld(true);

  root.add(orientationWrapper);

  // Helper to group named limb parts under an articulated pivot at their top-center joint
  const createLimbPivot = (names: Set<string>): THREE.Group | null => {
    const matches: THREE.Object3D[] = [];
    cloned.traverse((child) => {
      if (names.has(child.name)) {
        matches.push(child);
      }
    });
    if (matches.length === 0) return null;

    const parentNode = matches[0].parent ?? cloned;
    const limbBox = new THREE.Box3();
    for (const part of matches) {
      limbBox.expandByObject(part);
    }
    const center = new THREE.Vector3();
    limbBox.getCenter(center);

    // Convert world-space top-center joint back to `parentNode` local coordinates
    const worldJoint = new THREE.Vector3(
      center.x,
      limbBox.max.y - 0.04 * scaleFactor,
      center.z,
    );
    const localJoint = parentNode.worldToLocal(worldJoint.clone());

    const pivot = new THREE.Group();
    pivot.position.copy(localJoint);
    parentNode.add(pivot);

    for (const part of matches) {
      part.position.sub(localJoint);
      pivot.add(part);
    }

    return pivot;
  };

  const leftArmPivot = createLimbPivot(LEFT_ARM_NAMES);
  const rightArmPivot = createLimbPivot(RIGHT_ARM_NAMES);
  const leftLegPivot = createLimbPivot(LEFT_LEG_NAMES);
  const rightLegPivot = createLimbPivot(RIGHT_LEG_NAMES);

  return {
    root,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    baseY: 0,
  };
}

function GirlfriendGLBModel({
  speedRef,
  isRunningRef,
  modelUrl = '/models/her.glb',
  targetHeight = 1.66,
}: GirlfriendCharacterProps) {
  const gltf = useGLTF(modelUrl);
  const animRootRef = useRef<THREE.Group>(null);
  const gaitPhaseRef = useRef(0);

  const rig = useMemo(
    () => buildPivotedRig(gltf.scene, targetHeight),
    [gltf.scene, targetHeight],
  );

  useEffect(() => {
    // Rig geometries and materials are shared from useGLTF's cache; do not dispose here
    return () => {};
  }, [rig]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const speed = speedRef.current;
    const isMoving = speed > 0.15;
    const isRunning = isRunningRef.current && isMoving;

    if (isMoving) {
      const freq = isRunning ? 11.5 : 7.6;
      gaitPhaseRef.current += dt * freq;
    }

    const phase = gaitPhaseRef.current;
    const moveBlend = THREE.MathUtils.clamp(speed / 2.8, 0, 1);

    // Whole-body breathing / gait bob & natural stride lean
    if (animRootRef.current) {
      const idleBreath = Math.sin(state.clock.elapsedTime * 2.1) * 0.006;
      const walkBob =
        Math.abs(Math.sin(phase)) * (isRunning ? 0.045 : 0.025) * moveBlend;
      const targetY = rig.baseY + (isMoving ? walkBob : idleBreath);
      animRootRef.current.position.y = THREE.MathUtils.damp(
        animRootRef.current.position.y,
        targetY,
        14,
        dt,
      );

      const targetLeanX = isMoving ? (isRunning ? 0.12 : 0.055) : 0;
      const targetSwayZ = isMoving
        ? Math.sin(phase) * (isRunning ? 0.032 : 0.018) * moveBlend
        : 0;
      animRootRef.current.rotation.x = THREE.MathUtils.damp(
        animRootRef.current.rotation.x,
        targetLeanX,
        10,
        dt,
      );
      animRootRef.current.rotation.z = THREE.MathUtils.damp(
        animRootRef.current.rotation.z,
        targetSwayZ,
        10,
        dt,
      );
    }

    // Articulated arm & lower-leg swing (note: `cloned` is rotated -90 deg on X, so local X is forward/back swing)
    const armAmp = (isRunning ? 0.42 : 0.24) * moveBlend;
    const legAmp = (isRunning ? 0.34 : 0.2) * moveBlend;
    const swing = Math.sin(phase);

    if (rig.leftArmPivot) {
      const target = isMoving ? swing * armAmp : Math.sin(state.clock.elapsedTime * 1.4) * 0.02;
      rig.leftArmPivot.rotation.x = THREE.MathUtils.damp(
        rig.leftArmPivot.rotation.x,
        target,
        12,
        dt,
      );
    }
    if (rig.rightArmPivot) {
      const target = isMoving ? -swing * armAmp : -Math.sin(state.clock.elapsedTime * 1.4) * 0.02;
      rig.rightArmPivot.rotation.x = THREE.MathUtils.damp(
        rig.rightArmPivot.rotation.x,
        target,
        12,
        dt,
      );
    }
    if (rig.leftLegPivot) {
      const target = isMoving ? -swing * legAmp : 0;
      rig.leftLegPivot.rotation.x = THREE.MathUtils.damp(
        rig.leftLegPivot.rotation.x,
        target,
        14,
        dt,
      );
    }
    if (rig.rightLegPivot) {
      const target = isMoving ? swing * legAmp : 0;
      rig.rightLegPivot.rotation.x = THREE.MathUtils.damp(
        rig.rightLegPivot.rotation.x,
        target,
        14,
        dt,
      );
    }
  });

  return (
    <group ref={animRootRef}>
      <primitive object={rig.root} />
    </group>
  );
}

function GirlfriendFallbackSilhouette() {
  return (
    <group>
      <mesh position={[-0.1, 0.06, 0]} castShadow>
        <boxGeometry args={[0.1, 0.12, 0.2]} />
        <meshStandardMaterial color={PALETTE.darkWood} roughness={0.65} />
      </mesh>
      <mesh position={[0.1, 0.06, 0]} castShadow>
        <boxGeometry args={[0.1, 0.12, 0.2]} />
        <meshStandardMaterial color={PALETTE.darkWood} roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.56, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.24, 0.9, 18]} />
        <meshStandardMaterial color="#E88FA6" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.15, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.13, 0.38, 18]} />
        <meshStandardMaterial color="#E88FA6" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <sphereGeometry args={[0.13, 18, 18]} />
        <meshStandardMaterial color="#E6C3A8" roughness={0.62} />
      </mesh>
      <mesh position={[0, 1.53, -0.02]} castShadow>
        <sphereGeometry args={[0.142, 18, 18]} />
        <meshStandardMaterial color="#3A261B" roughness={0.72} />
      </mesh>
    </group>
  );
}

class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function GirlfriendCharacter(props: GirlfriendCharacterProps) {
  return (
    <ModelErrorBoundary fallback={<GirlfriendFallbackSilhouette />}>
      <Suspense fallback={<GirlfriendFallbackSilhouette />}>
        <GirlfriendGLBModel {...props} />
      </Suspense>
    </ModelErrorBoundary>
  );
}

useGLTF.preload('/models/her.glb');

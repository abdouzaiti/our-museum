import { Component, type ReactNode, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, useGLTF } from '@react-three/drei';
import { CapsuleCollider, RigidBody } from '@react-three/rapier';
import { PALETTE } from '../app/GameState';
import { playerWorldPos } from '../camera/ThirdPersonCamera';
import { useGameStore } from '../stores/gameStore';

export interface BoyfriendCharacterProps {
  position?: [number, number, number];
  rotationY?: number;
  modelUrl?: string;
  targetHeight?: number;
}

interface PreparedHimRig {
  root: THREE.Group;
  hips: THREE.Bone | null;
  spine: THREE.Bone | null;
  head: THREE.Bone | null;
  leftThigh: THREE.Bone | null;
  leftKnee: THREE.Bone | null;
  leftAnkle: THREE.Bone | null;
  rightThigh: THREE.Bone | null;
  rightKnee: THREE.Bone | null;
  rightAnkle: THREE.Bone | null;
  leftUpperArm: THREE.Bone | null;
  leftForearm: THREE.Bone | null;
  rightUpperArm: THREE.Bone | null;
  rightForearm: THREE.Bone | null;
  hipsRestPos: THREE.Vector3;
  legDropScale: number;
  disposables: Array<{ dispose: () => void }>;
}

const BONE_HIPS = 0;
const BONE_SPINE = 1;
const BONE_HEAD = 2;
const BONE_L_THIGH = 3;
const BONE_L_KNEE = 4;
const BONE_L_ANKLE = 5;
const BONE_R_THIGH = 6;
const BONE_R_KNEE = 7;
const BONE_R_ANKLE = 8;
const BONE_L_UPPER_ARM = 9;
const BONE_L_FOREARM = 10;
const BONE_R_UPPER_ARM = 11;
const BONE_R_FOREARM = 12;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function prepareBoyfriendRig(
  sourceScene: THREE.Object3D,
  targetHeight: number,
): PreparedHimRig {
  const cloned = sourceScene.clone(true);
  const disposables: Array<{ dispose: () => void }> = [];

  cloned.updateMatrixWorld(true);
  const sourceBox = new THREE.Box3().setFromObject(cloned);
  const sourceSize = new THREE.Vector3();
  sourceBox.getSize(sourceSize);
  const isZUp = sourceSize.z > sourceSize.y * 1.35;

  let singleMesh: THREE.Mesh | null = null;
  let meshCount = 0;
  cloned.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      meshCount++;
      singleMesh = obj as THREE.Mesh;
    }
  });

  let hips: THREE.Bone | null = null;
  let spine: THREE.Bone | null = null;
  let head: THREE.Bone | null = null;
  let leftThigh: THREE.Bone | null = null;
  let leftKnee: THREE.Bone | null = null;
  let leftAnkle: THREE.Bone | null = null;
  let rightThigh: THREE.Bone | null = null;
  let rightKnee: THREE.Bone | null = null;
  let rightAnkle: THREE.Bone | null = null;
  let leftUpperArm: THREE.Bone | null = null;
  let leftForearm: THREE.Bone | null = null;
  let rightUpperArm: THREE.Bone | null = null;
  let rightForearm: THREE.Bone | null = null;
  let hipsRestPos = new THREE.Vector3();
  let legDropScale = 0.45;
  let skinnedMeshRef: THREE.SkinnedMesh | null = null;
  let skeletonRef: THREE.Skeleton | null = null;

  if (meshCount === 1 && singleMesh !== null) {
    const srcMesh = singleMesh as THREE.Mesh;
    const geometry = srcMesh.geometry.clone();
    disposables.push(geometry);

    if (isZUp) {
      geometry.rotateX(-Math.PI / 2);
    }
    if (!geometry.attributes.normal) {
      geometry.computeVertexNormals();
    }
    geometry.computeBoundingBox();

    const box = geometry.boundingBox ?? new THREE.Box3();
    const size = new THREE.Vector3();
    const boxCenter = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(boxCenter);

    const minY = box.min.y;
    const h = Math.max(size.y, 0.01);
    const wHalf = Math.max(size.x * 0.5, 0.01);
    const cx = boxCenter.x;
    const cz = boxCenter.z;
    const yAt = (ny: number) => minY + ny * h;

    legDropScale = h * 0.48;

    // Full anatomical human skeleton matching GirlfriendCharacter
    hips = new THREE.Bone();
    hips.name = 'him_hips';
    hips.position.set(cx, yAt(0.51), cz);
    hipsRestPos.copy(hips.position);

    spine = new THREE.Bone();
    spine.name = 'him_spine';
    spine.position.set(0, yAt(0.68) - yAt(0.51), 0);
    hips.add(spine);

    head = new THREE.Bone();
    head.name = 'him_head';
    head.position.set(0, yAt(0.86) - yAt(0.68), 0);
    spine.add(head);

    const hipOffsetX = Math.min(0.085, wHalf * 0.32);

    leftThigh = new THREE.Bone();
    leftThigh.name = 'him_leftThigh';
    leftThigh.position.set(hipOffsetX, yAt(0.49) - yAt(0.51), 0);
    hips.add(leftThigh);

    leftKnee = new THREE.Bone();
    leftKnee.name = 'him_leftKnee';
    leftKnee.position.set(0, yAt(0.27) - yAt(0.49), 0);
    leftThigh.add(leftKnee);

    leftAnkle = new THREE.Bone();
    leftAnkle.name = 'him_leftAnkle';
    leftAnkle.position.set(0, yAt(0.06) - yAt(0.27), 0);
    leftKnee.add(leftAnkle);

    rightThigh = new THREE.Bone();
    rightThigh.name = 'him_rightThigh';
    rightThigh.position.set(-hipOffsetX, yAt(0.49) - yAt(0.51), 0);
    hips.add(rightThigh);

    rightKnee = new THREE.Bone();
    rightKnee.name = 'him_rightKnee';
    rightKnee.position.set(0, yAt(0.27) - yAt(0.49), 0);
    rightThigh.add(rightKnee);

    rightAnkle = new THREE.Bone();
    rightAnkle.name = 'him_rightAnkle';
    rightAnkle.position.set(0, yAt(0.06) - yAt(0.27), 0);
    rightKnee.add(rightAnkle);

    const shoulderOffsetX = Math.min(0.18, wHalf * 0.65);
    const elbowOffsetX = Math.min(0.05, wHalf * 0.18);

    leftUpperArm = new THREE.Bone();
    leftUpperArm.name = 'him_leftUpperArm';
    leftUpperArm.position.set(shoulderOffsetX, yAt(0.72) - yAt(0.68), 0);
    spine.add(leftUpperArm);

    leftForearm = new THREE.Bone();
    leftForearm.name = 'him_leftForearm';
    leftForearm.position.set(elbowOffsetX, yAt(0.55) - yAt(0.72), 0);
    leftUpperArm.add(leftForearm);

    rightUpperArm = new THREE.Bone();
    rightUpperArm.name = 'him_rightUpperArm';
    rightUpperArm.position.set(-shoulderOffsetX, yAt(0.72) - yAt(0.68), 0);
    spine.add(rightUpperArm);

    rightForearm = new THREE.Bone();
    rightForearm.name = 'him_rightForearm';
    rightForearm.position.set(-elbowOffsetX, yAt(0.55) - yAt(0.72), 0);
    rightUpperArm.add(rightForearm);

    const posAttr = geometry.attributes.position;
    const vCount = posAttr.count;
    const skinIndices = new Uint16Array(vCount * 4);
    const skinWeights = new Float32Array(vCount * 4);
    const rawWeights = new Float32Array(13);

    for (let i = 0; i < vCount; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);

      const dx = vx - cx;
      const ny = (vy - minY) / h;
      const absX = Math.abs(dx);

      rawWeights.fill(0);

      if (ny >= 0.51) {
        // Upper body: spine/head + arms
        const headBlend = smoothstep(0.80, 0.88, ny);
        const spineBlend = smoothstep(0.51, 0.66, ny) * (1 - headBlend);
        const hipsUpperBlend = Math.max(0, 1 - smoothstep(0.51, 0.60, ny));

        // Arm isolation mask
        const armSideMask = smoothstep(wHalf * 0.52, wHalf * 0.72, absX);
        const armVerticalMask = smoothstep(0.38, 0.44, ny) * (1 - smoothstep(0.72, 0.78, ny));
        const armWeight = armSideMask * armVerticalMask;
        const torsoWeight = 1 - armWeight;

        rawWeights[BONE_HIPS] = hipsUpperBlend * torsoWeight;
        rawWeights[BONE_SPINE] = spineBlend * torsoWeight;
        rawWeights[BONE_HEAD] = headBlend * torsoWeight;

        if (armWeight > 0.0001) {
          const elbowBlend = 1 - smoothstep(0.52, 0.62, ny);
          if (dx >= 0) {
            rawWeights[BONE_L_UPPER_ARM] = armWeight * (1 - elbowBlend);
            rawWeights[BONE_L_FOREARM] = armWeight * elbowBlend;
          } else {
            rawWeights[BONE_R_UPPER_ARM] = armWeight * (1 - elbowBlend);
            rawWeights[BONE_R_FOREARM] = armWeight * elbowBlend;
          }
        }
      } else {
        // Lower body (ny < 0.51): trousers, knees, feet/shoes
        const hipRootBlend = smoothstep(0.44, 0.51, ny);
        const legTotal = 1 - hipRootBlend;
        rawWeights[BONE_HIPS] = hipRootBlend;

        // Clean separation between left leg (+X) and right leg (-X)
        const leftFrac = smoothstep(-0.025, 0.025, dx);
        const rightFrac = 1 - leftFrac;

        // Thigh (0.49 -> 0.27), Knee (0.27 -> 0.06), Ankle/Foot (<0.06)
        const kneeZone = 1 - smoothstep(0.24, 0.30, ny);
        const ankleZone = 1 - smoothstep(0.045, 0.08, ny);

        const thighShare = 1 - kneeZone;
        const shinShare = kneeZone * (1 - ankleZone);
        const footShare = kneeZone * ankleZone;

        rawWeights[BONE_L_THIGH] = legTotal * leftFrac * thighShare;
        rawWeights[BONE_L_KNEE] = legTotal * leftFrac * shinShare;
        rawWeights[BONE_L_ANKLE] = legTotal * leftFrac * footShare;

        rawWeights[BONE_R_THIGH] = legTotal * rightFrac * thighShare;
        rawWeights[BONE_R_KNEE] = legTotal * rightFrac * shinShare;
        rawWeights[BONE_R_ANKLE] = legTotal * rightFrac * footShare;
      }

      // Pick top 4 weights
      let i0 = 0, i1 = 0, i2 = 0, i3 = 0;
      let w0 = 0, w1 = 0, w2 = 0, w3 = 0;
      for (let b = 0; b < 13; b++) {
        const w = rawWeights[b];
        if (w <= 0) continue;
        if (w > w0) {
          w3 = w2; i3 = i2;
          w2 = w1; i2 = i1;
          w1 = w0; i1 = i0;
          w0 = w; i0 = b;
        } else if (w > w1) {
          w3 = w2; i3 = i2;
          w2 = w1; i2 = i1;
          w1 = w; i1 = b;
        } else if (w > w2) {
          w3 = w2; i3 = i2;
          w2 = w; i2 = b;
        } else if (w > w3) {
          w3 = w; i3 = b;
        }
      }

      const sum = w0 + w1 + w2 + w3;
      const baseIdx = i * 4;
      if (sum > 0.00001) {
        const inv = 1 / sum;
        skinIndices[baseIdx] = i0;
        skinIndices[baseIdx + 1] = i1;
        skinIndices[baseIdx + 2] = i2;
        skinIndices[baseIdx + 3] = i3;
        skinWeights[baseIdx] = w0 * inv;
        skinWeights[baseIdx + 1] = w1 * inv;
        skinWeights[baseIdx + 2] = w2 * inv;
        skinWeights[baseIdx + 3] = w3 * inv;
      } else {
        skinIndices[baseIdx] = BONE_HIPS;
        skinWeights[baseIdx] = 1;
      }
    }

    geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
    geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));

    const material = srcMesh.material;
    const skinnedMesh = new THREE.SkinnedMesh(geometry, material);
    skinnedMesh.name = srcMesh.name || 'him_skinned';
    skinnedMesh.castShadow = true;
    skinnedMesh.receiveShadow = true;
    skinnedMesh.frustumCulled = false;
    skinnedMesh.position.copy(srcMesh.position);
    skinnedMesh.rotation.copy(srcMesh.rotation);
    skinnedMesh.scale.copy(srcMesh.scale);
    skinnedMesh.add(hips);

    const bones = [
      hips,
      spine,
      head,
      leftThigh,
      leftKnee,
      leftAnkle,
      rightThigh,
      rightKnee,
      rightAnkle,
      leftUpperArm,
      leftForearm,
      rightUpperArm,
      rightForearm,
    ];
    const skeleton = new THREE.Skeleton(bones);
    disposables.push(skeleton);

    const parent = srcMesh.parent;
    if (parent) {
      parent.add(skinnedMesh);
      parent.remove(srcMesh);
    }

    skinnedMesh.updateMatrixWorld(true);
    skinnedMesh.bind(skeleton);

    skinnedMeshRef = skinnedMesh;
    skeletonRef = skeleton;
  } else {
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (!mesh.geometry.attributes.normal) {
          mesh.geometry.computeVertexNormals();
        }
      }
    });
  }

  const orientationWrapper = new THREE.Group();
  if (isZUp && !skinnedMeshRef) {
    orientationWrapper.rotation.x = -Math.PI / 2;
  }
  orientationWrapper.add(cloned);
  orientationWrapper.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(orientationWrapper);
  const rawSize = new THREE.Vector3();
  rawBox.getSize(rawSize);
  const scaleFactor = rawSize.y > 0.01 ? targetHeight / rawSize.y : 1;

  orientationWrapper.scale.setScalar(scaleFactor);
  orientationWrapper.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(orientationWrapper);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  orientationWrapper.position.set(-center.x, -scaledBox.min.y, -center.z);
  orientationWrapper.updateMatrixWorld(true);

  if (skinnedMeshRef && skeletonRef) {
    skinnedMeshRef.updateMatrixWorld(true);
    skinnedMeshRef.bind(skeletonRef);
  }

  const root = new THREE.Group();
  root.add(orientationWrapper);

  return {
    root,
    hips,
    spine,
    head,
    leftThigh,
    leftKnee,
    leftAnkle,
    rightThigh,
    rightKnee,
    rightAnkle,
    leftUpperArm,
    leftForearm,
    rightUpperArm,
    rightForearm,
    hipsRestPos,
    legDropScale,
    disposables,
  };
}

const WAYPOINTS = [
  { pos: [-4.1, 0, -1.5], faceRot: 0, msg: "Welcome my kryptonite" },
  { pos: [-5.5, 0, -4.2], faceRot: -Math.PI / 2, msg: "Here our first date" },
  { pos: [-5.5, 0, -10.0], faceRot: -Math.PI / 2, msg: "Look how we are so sweet baby" },
  { pos: [-4.2, 0, -18.0], faceRot: 0, msg: "Every moment with you is magic" },
  { pos: [0, 0, -18.0], faceRot: 0, msg: "Our memories live forever here" },
  { pos: [4.2, 0, -18.0], faceRot: 0, msg: "Such a gorgeous smile you have" },
  { pos: [5.5, 0, -10.0], faceRot: Math.PI / 2, msg: "My favorite person in the universe" },
  { pos: [5.5, 0, -4.2], faceRot: Math.PI / 2, msg: "Forever by your side my love" },
  { pos: [4.1, 0, -1.5], faceRot: Math.PI, msg: "You make my world complete" },
];

function BoyfriendGLBModel({
  position,
  rotationY,
  modelUrl = '/models/him.glb',
  targetHeight = 1.9,
}: Required<Pick<BoyfriendCharacterProps, 'position' | 'rotationY'>> &
  Omit<BoyfriendCharacterProps, 'position' | 'rotationY'>) {
  const gltf = useGLTF(modelUrl);
  const animRootRef = useRef<THREE.Group>(null);
  const wpIndexRef = useRef(0);
  const standTimerRef = useRef(3.0); // start with 3s stand at first cadre
  const gaitPhaseRef = useRef(0);
  const [displayMsg, setDisplayMsg] = useState(WAYPOINTS[0].msg);
  const [showBubble, setShowBubble] = useState(false);

  const rig = useMemo(
    () => prepareBoyfriendRig(gltf.scene, targetHeight),
    [gltf.scene, targetHeight],
  );

  useEffect(() => {
    return () => {
      for (const item of rig.disposables) {
        item.dispose();
      }
    };
  }, [rig]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (rig.hips && rig.spine && rig.head) {
      const breath = Math.sin(t * 1.75);
      const store = useGameStore.getState();
      const isDoorActive = store.doorState === 'opening' || store.doorState === 'open';
      const isExploring = store.experienceState === 'exploring' || store.currentZone === 'museum';

      let leftThighTarget = 0;
      let rightThighTarget = 0;
      let leftKneeTarget = 0;
      let rightKneeTarget = 0;
      let leftAnkleTarget = 0;
      let rightAnkleTarget = 0;
      let leftArmTarget = 0;
      let rightArmTarget = 0;
      let leftForearmTarget = -0.04;
      let rightForearmTarget = -0.04;

      if (isExploring) {
        setShowBubble(true);
        const targetWp = WAYPOINTS[wpIndexRef.current];
        const curPos = animRootRef.current ? animRootRef.current.position : new THREE.Vector3();
        const targetX = targetWp.pos[0];
        const targetZ = targetWp.pos[2];

        const dx = targetX - curPos.x;
        const dz = targetZ - curPos.z;
        const dist = Math.hypot(dx, dz);

        if (standTimerRef.current > 0) {
          // Standing at cadre for 3 seconds
          standTimerRef.current -= dt;
          if (animRootRef.current) {
            animRootRef.current.rotation.y = THREE.MathUtils.damp(
              animRootRef.current.rotation.y,
              targetWp.faceRot,
              3,
              dt,
            );
          }
          const idleBreath = Math.sin(t * 1.5);
          rig.hips.position.y = THREE.MathUtils.damp(
            rig.hips.position.y,
            rig.hipsRestPos.y + idleBreath * 0.003,
            8,
            dt,
          );
          rig.hips.position.x = THREE.MathUtils.damp(rig.hips.position.x, rig.hipsRestPos.x, 8, dt);
          rig.hips.rotation.y = THREE.MathUtils.damp(rig.hips.rotation.y, 0, 8, dt);
          rig.hips.rotation.z = THREE.MathUtils.damp(rig.hips.rotation.z, 0, 8, dt);
          rig.spine.rotation.x = -0.08;
          rig.head.rotation.y = Math.sin(t * 0.6) * 0.08;

          if (displayMsg !== targetWp.msg) {
            setDisplayMsg(targetWp.msg);
          }
          if (standTimerRef.current <= 0) {
            wpIndexRef.current = (wpIndexRef.current + 1) % WAYPOINTS.length;
          }
        } else if (dist > 0.12) {
          // Walking very slowly and straight (facing forward in movement direction)
          const moveSpeed = 0.45; // very slow human walk
          const step = moveSpeed * dt;
          if (animRootRef.current) {
            animRootRef.current.position.x += (dx / dist) * Math.min(dist, step);
            animRootRef.current.position.z += (dz / dist) * Math.min(dist, step);
            animRootRef.current.position.y = 0;

            const moveAngle = Math.atan2(dx, dz);
            let diff = moveAngle - animRootRef.current.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            animRootRef.current.rotation.y += diff * Math.min(1, dt * 4);
          }

          // Step cadence for real human feet stepping one by one
          gaitPhaseRef.current += dt * 3.6;
          const phase = gaitPhaseRef.current;
          const leftPhase = phase;
          const rightPhase = phase + Math.PI;
          const leftSwing = Math.sin(leftPhase);
          const rightSwing = Math.sin(rightPhase);

          // Thigh stride swing
          const thighAmp = 0.36;
          leftThighTarget = -leftSwing * thighAmp;
          rightThighTarget = -rightSwing * thighAmp;

          // Knee lifts foot and bends backward as leg swings forward
          const leftSwingLift = Math.max(0, Math.cos(leftPhase));
          const rightSwingLift = Math.max(0, Math.cos(rightPhase));
          const leftPushBend = Math.max(0, -leftSwing) * 0.16;
          const rightPushBend = Math.max(0, -rightSwing) * 0.16;
          const kneeAmp = 0.44;
          leftKneeTarget = (leftSwingLift * 0.85 + leftPushBend) * kneeAmp;
          rightKneeTarget = (rightSwingLift * 0.85 + rightPushBend) * kneeAmp;

          // Ankle flexes to keep foot level during swing & heel strike
          const ankleAmp = 0.22;
          leftAnkleTarget = (-leftSwingLift * 0.6 + leftSwing * 0.45) * ankleAmp;
          rightAnkleTarget = (-rightSwingLift * 0.6 + rightSwing * 0.45) * ankleAmp;

          // Contralateral arm swing
          const armAmp = 0.28;
          leftArmTarget = leftSwing * armAmp;
          rightArmTarget = rightSwing * armAmp;
          leftForearmTarget = -Math.max(0, -leftSwing) * 0.2 - 0.04;
          rightForearmTarget = -Math.max(0, -rightSwing) * 0.2 - 0.04;

          // Hip bob & sway
          const strideBounce = Math.cos(phase * 2) * 0.016;
          const hipDropCompensation = rig.legDropScale * (1 - Math.cos(thighAmp * 0.88));
          const targetHipY = rig.hipsRestPos.y + strideBounce - hipDropCompensation * 0.68;
          const targetHipX = rig.hipsRestPos.x - leftSwing * 0.012;
          const hipYawTarget = -leftSwing * 0.06;
          const hipRollTarget = leftSwing * 0.026;

          rig.hips.position.y = THREE.MathUtils.damp(rig.hips.position.y, targetHipY, 12, dt);
          rig.hips.position.x = THREE.MathUtils.damp(rig.hips.position.x, targetHipX, 12, dt);
          rig.hips.rotation.y = THREE.MathUtils.damp(rig.hips.rotation.y, hipYawTarget, 12, dt);
          rig.hips.rotation.z = THREE.MathUtils.damp(rig.hips.rotation.z, hipRollTarget, 12, dt);

          rig.spine.rotation.x = THREE.MathUtils.damp(rig.spine.rotation.x, 0.04, 10, dt);
          rig.spine.rotation.y = THREE.MathUtils.damp(rig.spine.rotation.y, -hipYawTarget * 1.1, 10, dt);
          rig.head.rotation.y = THREE.MathUtils.damp(rig.head.rotation.y, Math.sin(t * 0.7) * 0.1, 8, dt);
        } else {
          // Reached waypoint: start 3 second stand pause
          standTimerRef.current = 3.0;
          setDisplayMsg(targetWp.msg);
        }
      } else {
        setShowBubble(false);
        const targetPosX = isDoorActive ? 0.45 : 0;
        const targetPosZ = isDoorActive ? -0.32 : 0;
        const targetSpineX = isDoorActive ? 0 : -0.18;
        const targetHipsZ = isDoorActive ? 0 : 0.15;
        const targetHeadYaw = isDoorActive ? 0 : -0.2;

        if (animRootRef.current) {
          animRootRef.current.position.x = THREE.MathUtils.damp(animRootRef.current.position.x, targetPosX, 3.5, dt);
          animRootRef.current.position.y = THREE.MathUtils.damp(animRootRef.current.position.y, 0, 3.5, dt);
          animRootRef.current.position.z = THREE.MathUtils.damp(animRootRef.current.position.z, targetPosZ, 3.5, dt);
          animRootRef.current.rotation.y = THREE.MathUtils.damp(animRootRef.current.rotation.y, 0, 3, dt);
        }

        rig.hips.position.y = THREE.MathUtils.damp(
          rig.hips.position.y,
          rig.hipsRestPos.y + breath * 0.0025,
          8,
          dt,
        );
        rig.hips.rotation.x = THREE.MathUtils.damp(rig.hips.rotation.x, 0, 6, dt);
        rig.hips.rotation.z = THREE.MathUtils.damp(
          rig.hips.rotation.z,
          targetHipsZ,
          6,
          dt,
        );
        rig.spine.rotation.x = THREE.MathUtils.damp(
          rig.spine.rotation.x,
          targetSpineX,
          6,
          dt,
        );
        rig.spine.rotation.y = THREE.MathUtils.damp(
          rig.spine.rotation.y,
          isDoorActive ? 0 : -0.35,
          5,
          dt,
        );
        rig.head.rotation.y = THREE.MathUtils.damp(
          rig.head.rotation.y,
          targetHeadYaw,
          6,
          dt,
        );
        rig.head.rotation.x = THREE.MathUtils.damp(
          rig.head.rotation.x,
          isDoorActive ? 0 : -0.1,
          5,
          dt,
        );
      }

      // Smoothly animate individual legs and arms for realistic footsteps
      const legDampRate = 14;
      if (rig.leftThigh) {
        rig.leftThigh.rotation.x = THREE.MathUtils.damp(rig.leftThigh.rotation.x, leftThighTarget, legDampRate, dt);
      }
      if (rig.leftKnee) {
        rig.leftKnee.rotation.x = THREE.MathUtils.damp(rig.leftKnee.rotation.x, leftKneeTarget, legDampRate, dt);
      }
      if (rig.leftAnkle) {
        rig.leftAnkle.rotation.x = THREE.MathUtils.damp(rig.leftAnkle.rotation.x, leftAnkleTarget, legDampRate, dt);
      }
      if (rig.rightThigh) {
        rig.rightThigh.rotation.x = THREE.MathUtils.damp(rig.rightThigh.rotation.x, rightThighTarget, legDampRate, dt);
      }
      if (rig.rightKnee) {
        rig.rightKnee.rotation.x = THREE.MathUtils.damp(rig.rightKnee.rotation.x, rightKneeTarget, legDampRate, dt);
      }
      if (rig.rightAnkle) {
        rig.rightAnkle.rotation.x = THREE.MathUtils.damp(rig.rightAnkle.rotation.x, rightAnkleTarget, legDampRate, dt);
      }
      if (rig.leftUpperArm) {
        rig.leftUpperArm.rotation.x = THREE.MathUtils.damp(rig.leftUpperArm.rotation.x, leftArmTarget, 12, dt);
      }
      if (rig.leftForearm) {
        rig.leftForearm.rotation.x = THREE.MathUtils.damp(rig.leftForearm.rotation.x, leftForearmTarget, 12, dt);
      }
      if (rig.rightUpperArm) {
        rig.rightUpperArm.rotation.x = THREE.MathUtils.damp(rig.rightUpperArm.rotation.x, rightArmTarget, 12, dt);
      }
      if (rig.rightForearm) {
        rig.rightForearm.rotation.x = THREE.MathUtils.damp(rig.rightForearm.rotation.x, rightForearmTarget, 12, dt);
      }
    } else if (animRootRef.current) {
      animRootRef.current.position.y = Math.sin(t * 1.75) * 0.004;
    }
  });

  return (
    <group ref={animRootRef}>
      <primitive object={rig.root} />
      {showBubble && (
        <Html position={[0, 2.1, 0]} center distanceFactor={9}>
          <div className="bg-[#1A1411]/95 border border-[#C9A45C]/75 px-4 py-2 shadow-2xl text-center whitespace-nowrap pointer-events-none animate-fade-in rounded-md">
            <p className="text-[9px] tracking-[0.2em] uppercase text-[#C9A45C] mb-0.5">
              Him
            </p>
            <p className="font-serif text-sm font-medium tracking-wide text-[#FFE2B5]">
              "{displayMsg}"
            </p>
          </div>
        </Html>
      )}
    </group>
  );
}

function BoyfriendFallbackSilhouette() {
  return (
    <group>
      <mesh position={[-0.1, 0.44, 0]} castShadow>
        <boxGeometry args={[0.14, 0.88, 0.16]} />
        <meshStandardMaterial color="#1E1E22" roughness={0.75} />
      </mesh>
      <mesh position={[0.1, 0.44, 0]} castShadow>
        <boxGeometry args={[0.14, 0.88, 0.16]} />
        <meshStandardMaterial color="#1E1E22" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.16, 0]} castShadow>
        <boxGeometry args={[0.42, 0.58, 0.22]} />
        <meshStandardMaterial color="#1A1A1E" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.6, 0]} castShadow>
        <sphereGeometry args={[0.13, 18, 18]} />
        <meshStandardMaterial color="#E0BFA4" roughness={0.62} />
      </mesh>
      <mesh position={[0, 1.64, -0.015]} castShadow>
        <sphereGeometry args={[0.136, 18, 18]} />
        <meshStandardMaterial color={PALETTE.darkWood} roughness={0.72} />
      </mesh>
    </group>
  );
}

class BoyfriendModelErrorBoundary extends Component<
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

export function BoyfriendCharacter({
  position = [0, 0, -2.35],
  rotationY = 0,
  modelUrl = '/models/him.glb',
  targetHeight = 1.9,
}: BoyfriendCharacterProps) {
  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={position}
      rotation={[0, rotationY, 0]}
    >
      <CapsuleCollider args={[0.65, 0.18]} position={[0, 0.95, 0]} />
      <BoyfriendModelErrorBoundary fallback={<BoyfriendFallbackSilhouette />}>
        <Suspense fallback={<BoyfriendFallbackSilhouette />}>
          <BoyfriendGLBModel
            position={position}
            rotationY={rotationY}
            modelUrl={modelUrl}
            targetHeight={targetHeight}
          />
        </Suspense>
      </BoyfriendModelErrorBoundary>
    </RigidBody>
  );
}

useGLTF.preload('/models/him.glb');

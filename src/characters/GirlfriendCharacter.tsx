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

interface ProceduralSkeletonRig {
  skinnedMesh: THREE.SkinnedMesh;
  skeleton: THREE.Skeleton;
  hips: THREE.Bone;
  spine: THREE.Bone;
  chestHead: THREE.Bone;
  leftThigh: THREE.Bone;
  leftKnee: THREE.Bone;
  leftAnkle: THREE.Bone;
  rightThigh: THREE.Bone;
  rightKnee: THREE.Bone;
  rightAnkle: THREE.Bone;
  leftUpperArm: THREE.Bone;
  leftForearm: THREE.Bone;
  rightUpperArm: THREE.Bone;
  rightForearm: THREE.Bone;
  hipsRestPos: THREE.Vector3;
  legDropScale: number;
}

interface PivotRig {
  root: THREE.Group;
  leftArmPivot: THREE.Group | null;
  rightArmPivot: THREE.Group | null;
  leftLegPivot: THREE.Group | null;
  rightLegPivot: THREE.Group | null;
  proceduralRig: ProceduralSkeletonRig | null;
  disposables: Array<{ dispose: () => void }>;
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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// Bone indices matching skeleton.bones array
const BONE_HIPS = 0;
const BONE_SPINE = 1;
const BONE_CHEST_HEAD = 2;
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

function createProceduralSkinnedMesh(
  sourceMesh: THREE.Mesh,
  bakeZUpRotation: boolean,
  disposables: Array<{ dispose: () => void }>,
): ProceduralSkeletonRig {
  const geometry = sourceMesh.geometry.clone();
  disposables.push(geometry);

  if (bakeZUpRotation) {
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

  // Build anatomical bone hierarchy in mesh-local coordinates (+Z forward, +Y up, +X left)
  const hips = new THREE.Bone();
  hips.name = 'hips';
  hips.position.set(cx, yAt(0.49), cz);

  const spine = new THREE.Bone();
  spine.name = 'spine';
  spine.position.set(0, yAt(0.57) - yAt(0.49), 0);
  hips.add(spine);

  const chestHead = new THREE.Bone();
  chestHead.name = 'chestHead';
  chestHead.position.set(0, yAt(0.73) - yAt(0.57), 0);
  spine.add(chestHead);

  const hipOffsetX = Math.min(0.065, wHalf * 0.24);

  const leftThigh = new THREE.Bone();
  leftThigh.name = 'leftThigh';
  leftThigh.position.set(hipOffsetX, yAt(0.47) - yAt(0.49), 0);
  hips.add(leftThigh);

  const leftKnee = new THREE.Bone();
  leftKnee.name = 'leftKnee';
  leftKnee.position.set(0, yAt(0.26) - yAt(0.47), 0);
  leftThigh.add(leftKnee);

  const leftAnkle = new THREE.Bone();
  leftAnkle.name = 'leftAnkle';
  leftAnkle.position.set(0, yAt(0.055) - yAt(0.26), 0);
  leftKnee.add(leftAnkle);

  const rightThigh = new THREE.Bone();
  rightThigh.name = 'rightThigh';
  rightThigh.position.set(-hipOffsetX, yAt(0.47) - yAt(0.49), 0);
  hips.add(rightThigh);

  const rightKnee = new THREE.Bone();
  rightKnee.name = 'rightKnee';
  rightKnee.position.set(0, yAt(0.26) - yAt(0.47), 0);
  rightThigh.add(rightKnee);

  const rightAnkle = new THREE.Bone();
  rightAnkle.name = 'rightAnkle';
  rightAnkle.position.set(0, yAt(0.055) - yAt(0.26), 0);
  rightKnee.add(rightAnkle);

  const shoulderOffsetX = Math.min(0.165, wHalf * 0.6);
  const elbowOffsetX = Math.min(0.045, wHalf * 0.16);

  const leftUpperArm = new THREE.Bone();
  leftUpperArm.name = 'leftUpperArm';
  leftUpperArm.position.set(shoulderOffsetX, yAt(0.71) - yAt(0.57), 0);
  spine.add(leftUpperArm);

  const leftForearm = new THREE.Bone();
  leftForearm.name = 'leftForearm';
  leftForearm.position.set(elbowOffsetX, yAt(0.56) - yAt(0.71), 0);
  leftUpperArm.add(leftForearm);

  const rightUpperArm = new THREE.Bone();
  rightUpperArm.name = 'rightUpperArm';
  rightUpperArm.position.set(-shoulderOffsetX, yAt(0.71) - yAt(0.57), 0);
  spine.add(rightUpperArm);

  const rightForearm = new THREE.Bone();
  rightForearm.name = 'rightForearm';
  rightForearm.position.set(-elbowOffsetX, yAt(0.56) - yAt(0.71), 0);
  rightUpperArm.add(rightForearm);

  // Assign smooth skinIndex & skinWeight per vertex (4 influences max)
  const posAttr = geometry.attributes.position;
  const vCount = posAttr.count;
  const skinIndices = new Uint16Array(vCount * 4);
  const skinWeights = new Float32Array(vCount * 4);

  const rawWeights = new Float32Array(13);

  for (let i = 0; i < vCount; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);

    const dx = vx - cx;
    const dz = vz - cz;
    const ny = (vy - minY) / h;
    const absX = Math.abs(dx);
    const rXZ = Math.hypot(dx, dz);

    rawWeights.fill(0);

    if (ny >= 0.495) {
      // Upper body: torso / head core + separated left/right arms
      const chestBlend = smoothstep(0.65, 0.75, ny);
      const spineBlend = smoothstep(0.495, 0.57, ny) * (1 - chestBlend);
      const hipsUpperBlend = Math.max(0, 1 - smoothstep(0.495, 0.57, ny));

      // Arm isolation mask: outside torso width, below shoulders, and not back-hair
      const armSideMask = smoothstep(wHalf * 0.59, wHalf * 0.74, absX);
      const armVerticalMask =
        smoothstep(0.38, 0.425, ny) * (1 - smoothstep(0.68, 0.735, ny));
      const armFrontMask = smoothstep(-0.105, -0.045, dz);
      const armWeight = armSideMask * armVerticalMask * armFrontMask;

      const torsoWeight = 1 - armWeight;
      rawWeights[BONE_HIPS] = hipsUpperBlend * torsoWeight;
      rawWeights[BONE_SPINE] = spineBlend * torsoWeight;
      rawWeights[BONE_CHEST_HEAD] = chestBlend * torsoWeight;

      if (armWeight > 0.0001) {
        const elbowBlend = 1 - smoothstep(0.52, 0.6, ny);
        if (dx >= 0) {
          rawWeights[BONE_L_UPPER_ARM] = armWeight * (1 - elbowBlend);
          rawWeights[BONE_L_FOREARM] = armWeight * elbowBlend;
        } else {
          rawWeights[BONE_R_UPPER_ARM] = armWeight * (1 - elbowBlend);
          rawWeights[BONE_R_FOREARM] = armWeight * elbowBlend;
        }
      }
    } else {
      // Lower body (ny < 0.495): shoes/ankles inside & flowing dress/skirt outside
      const armLowerLeak =
        smoothstep(wHalf * 0.64, wHalf * 0.77, absX) *
        smoothstep(0.385, 0.435, ny) *
        smoothstep(-0.105, -0.045, dz);

      if (armLowerLeak > 0.0001) {
        if (dx >= 0) rawWeights[BONE_L_FOREARM] = armLowerLeak;
        else rawWeights[BONE_R_FOREARM] = armLowerLeak;
      }

      const lowerWeight = 1 - armLowerLeak;
      // Smoothly transition from hips at waist (ny=0.495) down into leg/skirt stride
      const hipRootBlend = smoothstep(0.36, 0.495, ny);
      // Outer dress/skirt receives attenuated leg motion so fabric billows cleanly without tearing
      const isOuterSkirt = smoothstep(0.105, 0.165, rXZ) * smoothstep(0.025, 0.06, ny);
      const skirtAttenuation = 1 - 0.38 * isOuterSkirt;

      const legTotal = lowerWeight * (1 - hipRootBlend) * skirtAttenuation;
      rawWeights[BONE_HIPS] = lowerWeight - legTotal;

      // Wider midline blend on the skirt shell, tighter blend between left/right shoes
      const midHalfWidth = THREE.MathUtils.lerp(0.014, 0.048, isOuterSkirt);
      const leftFrac = smoothstep(-midHalfWidth, midHalfWidth, dx);
      const rightFrac = 1 - leftFrac;

      // Vertical leg joint distribution: thigh (0.48..0.28) -> knee (0.28..0.07) -> ankle/foot (<0.07)
      const kneeZone = 1 - smoothstep(0.22, 0.31, ny);
      const ankleZone = 1 - smoothstep(0.038, 0.075, ny);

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

    // Pick top 4 non-zero weights and normalize so sum === 1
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

  let material = sourceMesh.material;
  if (
    material instanceof THREE.MeshStandardMaterial &&
    !material.map &&
    material.roughness > 0.9
  ) {
    const clonedMat = material.clone();
    clonedMat.roughness = 0.74;
    clonedMat.metalness = 0.04;
    material = clonedMat;
    disposables.push(clonedMat);
  }

  const skinnedMesh = new THREE.SkinnedMesh(geometry, material);
  skinnedMesh.name = sourceMesh.name || 'her_skinned';
  skinnedMesh.castShadow = true;
  skinnedMesh.receiveShadow = true;
  skinnedMesh.frustumCulled = false;
  skinnedMesh.position.copy(sourceMesh.position);
  skinnedMesh.rotation.copy(sourceMesh.rotation);
  skinnedMesh.scale.copy(sourceMesh.scale);
  skinnedMesh.add(hips);

  const bones = [
    hips,
    spine,
    chestHead,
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

  skinnedMesh.updateMatrixWorld(true);
  skinnedMesh.bind(skeleton);

  return {
    skinnedMesh,
    skeleton,
    hips,
    spine,
    chestHead,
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
    hipsRestPos: hips.position.clone(),
    legDropScale: h * 0.47,
  };
}

function buildPivotedRig(
  sourceScene: THREE.Object3D,
  targetHeight: number,
): PivotRig {
  const cloned = sourceScene.clone(true);
  const disposables: Array<{ dispose: () => void }> = [];

  // Check if model uses named multi-part limbs vs single unrigged mesh
  let hasNamedLimbs = false;
  let meshCount = 0;
  let singleMesh: THREE.Mesh | null = null;
  cloned.traverse((obj) => {
    if (
      LEFT_ARM_NAMES.has(obj.name) ||
      RIGHT_ARM_NAMES.has(obj.name) ||
      LEFT_LEG_NAMES.has(obj.name) ||
      RIGHT_LEG_NAMES.has(obj.name)
    ) {
      hasNamedLimbs = true;
    }
    if ((obj as THREE.Mesh).isMesh) {
      meshCount++;
      singleMesh = obj as THREE.Mesh;
    }
  });

  // Auto-detect Z-up vs Y-up exported GLBs so the character always stands upright
  cloned.updateMatrixWorld(true);
  const sourceBox = new THREE.Box3().setFromObject(cloned);
  const sourceSize = new THREE.Vector3();
  sourceBox.getSize(sourceSize);
  const isZUp = sourceSize.z > sourceSize.y * 1.35;

  let proceduralRig: ProceduralSkeletonRig | null = null;

  if (!hasNamedLimbs && meshCount === 1 && singleMesh !== null) {
    const targetMesh = singleMesh as THREE.Mesh;
    proceduralRig = createProceduralSkinnedMesh(targetMesh, isZUp, disposables);
    const parent = targetMesh.parent;
    if (parent) {
      parent.add(proceduralRig.skinnedMesh);
      parent.remove(targetMesh);
    }
  } else {
    // Multi-part GLB path: keep shadows/normals/materials tidy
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
          disposables.push(clonedMat);
        }
      }
    });
  }

  const orientationWrapper = new THREE.Group();
  if (isZUp && !proceduralRig) {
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

  if (proceduralRig) {
    // Re-bind skeleton after final scaling & grounding transform
    proceduralRig.skinnedMesh.updateMatrixWorld(true);
    proceduralRig.skinnedMesh.bind(proceduralRig.skeleton);
  }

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
    const limbCenter = new THREE.Vector3();
    limbBox.getCenter(limbCenter);

    const worldJoint = new THREE.Vector3(
      limbCenter.x,
      limbBox.max.y - 0.04 * scaleFactor,
      limbCenter.z,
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

  const leftArmPivot = proceduralRig ? null : createLimbPivot(LEFT_ARM_NAMES);
  const rightArmPivot = proceduralRig ? null : createLimbPivot(RIGHT_ARM_NAMES);
  const leftLegPivot = proceduralRig ? null : createLimbPivot(LEFT_LEG_NAMES);
  const rightLegPivot = proceduralRig ? null : createLimbPivot(RIGHT_LEG_NAMES);

  return {
    root,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    proceduralRig,
    disposables,
    baseY: 0,
  };
}

function GirlfriendGLBModel({
  speedRef,
  isRunningRef,
  modelUrl = '/models/her.glb',
  targetHeight = 1.6,
}: GirlfriendCharacterProps) {
  const gltf = useGLTF(modelUrl);
  const animRootRef = useRef<THREE.Group>(null);
  const gaitPhaseRef = useRef(0);

  const rig = useMemo(
    () => buildPivotedRig(gltf.scene, targetHeight),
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
    const speed = speedRef.current;
    const isMoving = speed > 0.08;
    const isRunning = false; // She only walks slowly

    const normSpeed = 1.35;
    const speedRatio = THREE.MathUtils.clamp(speed / normSpeed, 0, 1.0);
    if (isMoving) {
      const baseFreq = 5.0; // Calm, graceful slow walking cadence
      gaitPhaseRef.current += dt * baseFreq * Math.max(0.4, speedRatio);
    }

    const phase = gaitPhaseRef.current;
    const moveBlend = THREE.MathUtils.clamp(speed / normSpeed, 0, 1.0);
    const t = state.clock.elapsedTime;

    if (rig.proceduralRig) {
      const p = rig.proceduralRig;
      const dampRate = isMoving ? 15 : 10;

      // Stride sine/cosine waves (right-handed +Z forward: negative X rotation swings forward)
      const leftPhase = phase;
      const rightPhase = phase + Math.PI;
      const leftSwing = Math.sin(leftPhase);
      const rightSwing = Math.sin(rightPhase);

      // Hip stride amplitude & asymmetric swing/stance knee bend
      const thighAmp = (isRunning ? 0.44 : 0.31) * moveBlend;
      const leftThighTarget = isMoving ? -leftSwing * thighAmp : 0;
      const rightThighTarget = isMoving ? -rightSwing * thighAmp : 0;

      // Knee bends backward (+rotX) predominantly when that leg swings forward & passes mid-swing
      const leftSwingLift = Math.max(0, Math.cos(leftPhase));
      const rightSwingLift = Math.max(0, Math.cos(rightPhase));
      const leftPushBend = Math.max(0, -leftSwing) * 0.16;
      const rightPushBend = Math.max(0, -rightSwing) * 0.16;
      const kneeAmp = (isRunning ? 0.56 : 0.36) * moveBlend;

      const leftKneeTarget = isMoving
        ? (leftSwingLift * 0.85 + leftPushBend) * kneeAmp
        : 0;
      const rightKneeTarget = isMoving
        ? (rightSwingLift * 0.85 + rightPushBend) * kneeAmp
        : 0;

      // Ankle keeps foot level during lift & flexes toes up at heel strike / down at push-off
      const ankleAmp = (isRunning ? 0.28 : 0.18) * moveBlend;
      const leftAnkleTarget = isMoving
        ? (-leftSwingLift * 0.6 + leftSwing * 0.45) * ankleAmp
        : 0;
      const rightAnkleTarget = isMoving
        ? (-rightSwingLift * 0.6 + rightSwing * 0.45) * ankleAmp
        : 0;

      // Ground-preserving hip bob: lowest at max stride so planted foot stays near Y=0
      const hipDropCompensation = p.legDropScale * (1 - Math.cos(thighAmp * 0.88));
      const strideBounce =
        Math.cos(phase * 2) * (isRunning ? 0.022 : 0.013) * Math.min(moveBlend, 1);
      const idleBreathY = Math.sin(t * 2.1) * 0.004;
      const targetHipY =
        p.hipsRestPos.y +
        (isMoving ? strideBounce - hipDropCompensation * 0.72 : idleBreathY);
      const targetHipX =
        p.hipsRestPos.x +
        (isMoving ? -leftSwing * 0.014 * Math.min(moveBlend, 1) : 0);

      const hipYawTarget = isMoving ? -leftSwing * 0.075 * Math.min(moveBlend, 1) : 0;
      const hipRollTarget = isMoving ? leftSwing * 0.032 * Math.min(moveBlend, 1) : 0;

      p.hips.position.y = THREE.MathUtils.damp(p.hips.position.y, targetHipY, 14, dt);
      p.hips.position.x = THREE.MathUtils.damp(p.hips.position.x, targetHipX, 12, dt);
      p.hips.rotation.y = THREE.MathUtils.damp(p.hips.rotation.y, hipYawTarget, 12, dt);
      p.hips.rotation.z = THREE.MathUtils.damp(p.hips.rotation.z, hipRollTarget, 12, dt);

      // Spine leans gently forward into stride and counter-twists against hips
      const spineLeanTarget = isMoving
        ? (isRunning ? 0.1 : 0.045) * Math.min(moveBlend, 1)
        : Math.sin(t * 2.1) * 0.012;
      const spineYawTarget = -hipYawTarget * 1.15;
      p.spine.rotation.x = THREE.MathUtils.damp(p.spine.rotation.x, spineLeanTarget, 10, dt);
      p.spine.rotation.y = THREE.MathUtils.damp(p.spine.rotation.y, spineYawTarget, 12, dt);

      // Head stabilization
      p.chestHead.rotation.x = THREE.MathUtils.damp(
        p.chestHead.rotation.x,
        -spineLeanTarget * 0.45,
        10,
        dt,
      );
      p.chestHead.rotation.y = THREE.MathUtils.damp(
        p.chestHead.rotation.y,
        hipYawTarget * 0.35,
        12,
        dt,
      );

      // Legs
      p.leftThigh.rotation.x = THREE.MathUtils.damp(p.leftThigh.rotation.x, leftThighTarget, dampRate, dt);
      p.leftKnee.rotation.x = THREE.MathUtils.damp(p.leftKnee.rotation.x, leftKneeTarget, dampRate, dt);
      p.leftAnkle.rotation.x = THREE.MathUtils.damp(p.leftAnkle.rotation.x, leftAnkleTarget, dampRate, dt);

      p.rightThigh.rotation.x = THREE.MathUtils.damp(p.rightThigh.rotation.x, rightThighTarget, dampRate, dt);
      p.rightKnee.rotation.x = THREE.MathUtils.damp(p.rightKnee.rotation.x, rightKneeTarget, dampRate, dt);
      p.rightAnkle.rotation.x = THREE.MathUtils.damp(p.rightAnkle.rotation.x, rightAnkleTarget, dampRate, dt);

      // Contralateral arm swing (left arm swings forward when right leg swings forward)
      const armAmp = (isRunning ? 0.42 : 0.25) * moveBlend;
      const idleArm = Math.sin(t * 1.5) * 0.018;
      const leftUpperArmTarget = isMoving ? leftSwing * armAmp : idleArm;
      const rightUpperArmTarget = isMoving ? rightSwing * armAmp : -idleArm;

      const leftForearmTarget = isMoving
        ? -Math.max(0, -leftSwing) * (isRunning ? 0.36 : 0.16) * moveBlend - 0.04
        : -0.02;
      const rightForearmTarget = isMoving
        ? -Math.max(0, -rightSwing) * (isRunning ? 0.36 : 0.16) * moveBlend - 0.04
        : -0.02;

      p.leftUpperArm.rotation.x = THREE.MathUtils.damp(p.leftUpperArm.rotation.x, leftUpperArmTarget, 12, dt);
      p.leftForearm.rotation.x = THREE.MathUtils.damp(p.leftForearm.rotation.x, leftForearmTarget, 12, dt);
      p.rightUpperArm.rotation.x = THREE.MathUtils.damp(p.rightUpperArm.rotation.x, rightUpperArmTarget, 12, dt);
      p.rightForearm.rotation.x = THREE.MathUtils.damp(p.rightForearm.rotation.x, rightForearmTarget, 12, dt);

      return;
    }

    // Fallback animation for multi-part named-pivot GLBs
    if (animRootRef.current) {
      const idleBreath = Math.sin(t * 2.1) * 0.006;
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

    const armAmp = (isRunning ? 0.42 : 0.24) * moveBlend;
    const legAmp = (isRunning ? 0.34 : 0.2) * moveBlend;
    const swing = Math.sin(phase);

    if (rig.leftArmPivot) {
      const target = isMoving ? swing * armAmp : Math.sin(t * 1.4) * 0.02;
      rig.leftArmPivot.rotation.x = THREE.MathUtils.damp(
        rig.leftArmPivot.rotation.x,
        target,
        12,
        dt,
      );
    }
    if (rig.rightArmPivot) {
      const target = isMoving ? -swing * armAmp : -Math.sin(t * 1.4) * 0.02;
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

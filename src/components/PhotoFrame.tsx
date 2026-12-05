import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { PALETTE } from '../app/GameState';
import type { FramePlacement } from '../data/frameLayout';
import { useGameStore } from '../stores/gameStore';
import {
  type BaroqueAssetKit,
  createBaroqueAssetKit,
  disposeBaroqueAssetKit,
} from '../utils/baroqueFrameGeometry';

interface SingleBaroqueFrameProps {
  placement: FramePlacement;
  kit: BaroqueAssetKit;
  maxAniso: number;
  goldMat: THREE.MeshStandardMaterial;
  brightGoldMat: THREE.MeshStandardMaterial;
  antiqueBronzeMat: THREE.MeshStandardMaterial;
  matBoardMat: THREE.MeshStandardMaterial;
  emptyCanvasMat: THREE.MeshStandardMaterial;
}

function CornerOrnament({
  x,
  y,
  rotZ,
  ornamentScale,
  kit,
  goldMat,
  brightGoldMat,
  antiqueBronzeMat,
}: {
  x: number;
  y: number;
  rotZ: number;
  ornamentScale: number;
  kit: BaroqueAssetKit;
  goldMat: THREE.MeshStandardMaterial;
  brightGoldMat: THREE.MeshStandardMaterial;
  antiqueBronzeMat: THREE.MeshStandardMaterial;
}) {
  return (
    <group position={[x, y, 0]} rotation={[0, 0, rotZ]} scale={ornamentScale}>
      {/* Base antiqued bronze shadow relief backing */}
      <mesh
        position={[0, 0, 0.022]}
        geometry={kit.cornerCartoucheGeo}
        material={antiqueBronzeMat}
        castShadow
      />
      {/* Raised gilded leaf cartouche */}
      <mesh
        position={[0.008, 0.008, 0.032]}
        scale={[0.92, 0.92, 1]}
        geometry={kit.cornerCartoucheGeo}
        material={goldMat}
        castShadow
      />
      {/* Twin baroque C-scroll tendrils */}
      <mesh
        geometry={kit.cornerScrollLeftGeo}
        material={brightGoldMat}
        castShadow
      />
      <mesh
        geometry={kit.cornerScrollRightGeo}
        material={brightGoldMat}
        castShadow
      />
      {/* Embossed corner floral cluster */}
      <mesh
        position={[0.035, 0.035, 0.074]}
        geometry={kit.rosetteGeo}
        material={brightGoldMat}
      />
      <mesh
        position={[0.012, 0.056, 0.068]}
        scale={0.75}
        geometry={kit.rosetteGeo}
        material={goldMat}
      />
      <mesh
        position={[0.056, 0.012, 0.068]}
        scale={0.75}
        geometry={kit.rosetteGeo}
        material={goldMat}
      />
    </group>
  );
}

function CenterCrestMedallion({
  x,
  y,
  rotZ,
  spanScale,
  ornamentScale,
  kit,
  goldMat,
  brightGoldMat,
  antiqueBronzeMat,
}: {
  x: number;
  y: number;
  rotZ: number;
  spanScale: number;
  ornamentScale: number;
  kit: BaroqueAssetKit;
  goldMat: THREE.MeshStandardMaterial;
  brightGoldMat: THREE.MeshStandardMaterial;
  antiqueBronzeMat: THREE.MeshStandardMaterial;
}) {
  return (
    <group
      position={[x, y, 0]}
      rotation={[0, 0, rotZ]}
      scale={[1, ornamentScale, ornamentScale]}
    >
      {/* Dark bronze undercut shadow shell */}
      <mesh
        position={[0, 0.012, 0.024]}
        geometry={kit.medallionShellGeo}
        material={antiqueBronzeMat}
        castShadow
      />
      {/* Burnished gilded rococo crest */}
      <mesh
        position={[0, 0.016, 0.036]}
        scale={[0.9, 0.9, 1]}
        geometry={kit.medallionShellGeo}
        material={goldMat}
        castShadow
      />
      {/* Sweeping S-scroll wings along edge */}
      <mesh
        scale={[spanScale, 1, 1]}
        geometry={kit.medallionWingLeftGeo}
        material={brightGoldMat}
        castShadow
      />
      <mesh
        scale={[spanScale, 1, 1]}
        geometry={kit.medallionWingRightGeo}
        material={brightGoldMat}
        castShadow
      />
      {/* Center crest finial beads */}
      <mesh
        position={[0, 0.025, 0.078]}
        scale={[1.15, 1.35, 1]}
        geometry={kit.rosetteGeo}
        material={brightGoldMat}
      />
      <mesh
        position={[0, 0.065, 0.07]}
        scale={0.85}
        geometry={kit.rosetteGeo}
        material={goldMat}
      />
    </group>
  );
}

const imageElementCache = new Map<string, Promise<HTMLImageElement>>();

function loadCachedImage(src: string): Promise<HTMLImageElement> {
  const existing = imageElementCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => undefined).finally(() => resolve(img));
      } else {
        resolve(img);
      }
    };
    img.onerror = (err) => {
      imageElementCache.delete(src);
      reject(err);
    };
    img.src = src;
  });

  imageElementCache.set(src, promise);
  return promise;
}

function ImageCanvas({
  src,
  canvasW,
  canvasH,
  maxAniso,
  fallbackMat,
}: {
  src: string;
  canvasW: number;
  canvasH: number;
  maxAniso: number;
  fallbackMat: THREE.MeshStandardMaterial;
}) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    let createdTex: THREE.Texture | null = null;

    loadCachedImage(src)
      .then((img) => {
        if (!active) return;
        const tex = new THREE.Texture(img);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;

        const imgAspect =
          img.naturalWidth > 0 && img.naturalHeight > 0
            ? img.naturalWidth / img.naturalHeight
            : canvasW / canvasH;
        const frameAspect = canvasW / canvasH;

        if (imgAspect > frameAspect) {
          const keep = frameAspect / imgAspect;
          tex.repeat.set(keep, 1);
          tex.offset.set((1 - keep) / 2, 0);
        } else {
          const keep = imgAspect / frameAspect;
          tex.repeat.set(1, keep);
          tex.offset.set(0, (1 - keep) * 0.52);
        }

        tex.needsUpdate = true;
        createdTex = tex;
        setTexture(tex);
      })
      .catch(() => {
        if (active) setTexture(null);
      });

    return () => {
      active = false;
      if (createdTex) {
        createdTex.dispose();
      }
    };
  }, [src, canvasW, canvasH, maxAniso]);

  if (!texture) {
    return (
      <mesh
        key="photo-fallback"
        position={[0, 0, 0.018]}
        material={fallbackMat}
        receiveShadow
      >
        <boxGeometry args={[canvasW, canvasH, 0.005]} />
      </mesh>
    );
  }

  return (
    <mesh key={`photo-plane-${src}`} position={[0, 0, 0.022]} receiveShadow>
      <planeGeometry args={[canvasW, canvasH]} />
      <meshStandardMaterial
        map={texture}
        emissiveMap={texture}
        emissive="#ffffff"
        emissiveIntensity={0.44}
        roughness={0.55}
        metalness={0.02}
        envMapIntensity={0.35}
      />
    </mesh>
  );
}

function VideoCanvas({
  src,
  canvasW,
  canvasH,
  videoRotation = 0,
  forceMuted = false,
}: {
  src: string;
  canvasW: number;
  canvasH: number;
  videoRotation?: number;
  forceMuted?: boolean;
}) {
  const isMuted = useGameStore((s) => s.isMuted);
  const audioUnlocked = useGameStore((s) => s.audioUnlocked);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);
  const [videoTex, setVideoTex] = useState<THREE.VideoTexture | null>(null);

  useEffect(() => {
    const video = document.createElement('video');
    video.src = src;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    video.setAttribute('playsinline', 'true');
    video.setAttribute('webkit-playsinline', 'true');
    video.preload = 'auto';
    video.muted = true; // Start muted for guaranteed browser autoplay

    const tex = new THREE.VideoTexture(video);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;

    const handleMetadata = () => {
      const vw = video.videoWidth || 1080;
      const vh = video.videoHeight || 1920;
      const isQuarterTurn = Math.abs(Math.abs(videoRotation) - Math.PI / 2) < 0.1;

      const visualAspect = isQuarterTurn ? vh / vw : vw / vh;
      const frameAspect = canvasW / canvasH;

      // Center-crop UV repeat/offset so video fills frame without stretching
      if (visualAspect > frameAspect) {
        const keep = frameAspect / visualAspect;
        if (isQuarterTurn) {
          tex.repeat.set(1, keep);
          tex.offset.set(0, (1 - keep) / 2);
        } else {
          tex.repeat.set(keep, 1);
          tex.offset.set((1 - keep) / 2, 0);
        }
      } else {
        const keep = visualAspect / frameAspect;
        if (isQuarterTurn) {
          tex.repeat.set(keep, 1);
          tex.offset.set((1 - keep) / 2, 0);
        } else {
          tex.repeat.set(1, keep);
          tex.offset.set(0, (1 - keep) / 2);
        }
      }
      tex.needsUpdate = true;
    };

    video.addEventListener('loadedmetadata', handleMetadata);
    video.addEventListener('loadeddata', handleMetadata);
    if (video.readyState >= 1) {
      handleMetadata();
    }
    void video.play().catch(() => undefined);

    setVideoEl(video);
    setVideoTex(tex);

    return () => {
      video.removeEventListener('loadedmetadata', handleMetadata);
      video.removeEventListener('loadeddata', handleMetadata);
      video.pause();
      video.removeAttribute('src');
      video.load();
      tex.dispose();
    };
  }, [src, canvasW, canvasH, videoRotation]);

  useEffect(() => {
    if (!videoEl) return;
    videoEl.muted = forceMuted || isMuted || !audioUnlocked;
    if (videoEl.paused) {
      void videoEl.play().catch(() => {
        videoEl.muted = true;
        void videoEl.play().catch(() => undefined);
      });
    }
  }, [videoEl, forceMuted, isMuted, audioUnlocked]);

  if (!videoTex) return null;

  const isQuarterTurn = Math.abs(Math.abs(videoRotation) - Math.PI / 2) < 0.1;
  const planeW = isQuarterTurn ? canvasH : canvasW;
  const planeH = isQuarterTurn ? canvasW : canvasH;

  return (
    <mesh position={[0, 0, 0.023]} rotation={[0, 0, videoRotation]}>
      <planeGeometry args={[planeW, planeH]} />
      <meshStandardMaterial
        map={videoTex}
        emissiveMap={videoTex}
        emissive="#ffffff"
        emissiveIntensity={0.42}
        roughness={0.42}
        metalness={0.02}
      />
    </mesh>
  );
}

function SingleBaroqueFrame({
  placement,
  kit,
  maxAniso,
  goldMat,
  brightGoldMat,
  antiqueBronzeMat,
  matBoardMat,
  emptyCanvasMat,
}: SingleBaroqueFrameProps) {
  const { width, height, position, rotation } = placement;

  const railWidth = 0.115;
  const railDepth = 0.068;
  const stepWidth = 0.032;
  const filletWidth = 0.018;
  const matPadding = 0.085;
  const ornamentScale = 1.18;

  const innerW = width - railWidth * 2;
  const innerH = height - railWidth * 2;

  const canvasW = Math.max(0.28, innerW - matPadding * 2);
  const canvasH = Math.max(0.28, innerH - matPadding * 2);

  const hWingScale = Math.max(0.95, (width * 0.42) / 0.34);
  const vWingScale = Math.max(0.95, (height * 0.42) / 0.34);

  return (
    <group position={position} rotation={rotation}>
      {/* ==================== 1. MAIN SCULPTED GILDED FRAME RAILS ==================== */}
      {/* Top Rail */}
      <mesh
        position={[0, height / 2 - railWidth / 2, railDepth / 2]}
        material={goldMat}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, railWidth, railDepth]} />
      </mesh>
      {/* Bottom Rail */}
      <mesh
        position={[0, -height / 2 + railWidth / 2, railDepth / 2]}
        material={goldMat}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, railWidth, railDepth]} />
      </mesh>
      {/* Left Rail */}
      <mesh
        position={[-width / 2 + railWidth / 2, 0, railDepth / 2]}
        material={goldMat}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[railWidth, innerH, railDepth]} />
      </mesh>
      {/* Right Rail */}
      <mesh
        position={[width / 2 - railWidth / 2, 0, railDepth / 2]}
        material={goldMat}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[railWidth, innerH, railDepth]} />
      </mesh>

      {/* ==================== 2. RAISED OUTER & INNER GOLD BEADING ==================== */}
      {/* Outer raised ridge */}
      <mesh
        position={[0, height / 2 - 0.016, railDepth + 0.008]}
        material={brightGoldMat}
      >
        <boxGeometry args={[width - 0.04, 0.022, 0.02]} />
      </mesh>
      <mesh
        position={[0, -height / 2 + 0.016, railDepth + 0.008]}
        material={brightGoldMat}
      >
        <boxGeometry args={[width - 0.04, 0.022, 0.02]} />
      </mesh>
      <mesh
        position={[-width / 2 + 0.016, 0, railDepth + 0.008]}
        material={brightGoldMat}
      >
        <boxGeometry args={[0.022, height - 0.04, 0.02]} />
      </mesh>
      <mesh
        position={[width / 2 - 0.016, 0, railDepth + 0.008]}
        material={brightGoldMat}
      >
        <boxGeometry args={[0.022, height - 0.04, 0.02]} />
      </mesh>

      {/* Antiqued bronze stepped shadow channel */}
      <mesh
        position={[0, innerH / 2 - stepWidth / 2, railDepth * 0.56]}
        material={antiqueBronzeMat}
      >
        <boxGeometry args={[innerW, stepWidth, railDepth * 0.65]} />
      </mesh>
      <mesh
        position={[0, -innerH / 2 + stepWidth / 2, railDepth * 0.56]}
        material={antiqueBronzeMat}
      >
        <boxGeometry args={[innerW, stepWidth, railDepth * 0.65]} />
      </mesh>
      <mesh
        position={[-innerW / 2 + stepWidth / 2, 0, railDepth * 0.56]}
        material={antiqueBronzeMat}
      >
        <boxGeometry
          args={[stepWidth, innerH - stepWidth * 2, railDepth * 0.65]}
        />
      </mesh>
      <mesh
        position={[innerW / 2 - stepWidth / 2, 0, railDepth * 0.56]}
        material={antiqueBronzeMat}
      >
        <boxGeometry
          args={[stepWidth, innerH - stepWidth * 2, railDepth * 0.65]}
        />
      </mesh>

      {/* Crisp inner burnished gold fillet */}
      <mesh
        position={[0, innerH / 2 - stepWidth - filletWidth / 2, 0.028]}
        material={brightGoldMat}
      >
        <boxGeometry args={[innerW - stepWidth * 2, filletWidth, 0.024]} />
      </mesh>
      <mesh
        position={[0, -innerH / 2 + stepWidth + filletWidth / 2, 0.028]}
        material={brightGoldMat}
      >
        <boxGeometry args={[innerW - stepWidth * 2, filletWidth, 0.024]} />
      </mesh>
      <mesh
        position={[-innerW / 2 + stepWidth + filletWidth / 2, 0, 0.028]}
        material={brightGoldMat}
      >
        <boxGeometry
          args={[filletWidth, innerH - (stepWidth + filletWidth) * 2, 0.024]}
        />
      </mesh>
      <mesh
        position={[innerW / 2 - stepWidth - filletWidth / 2, 0, 0.028]}
        material={brightGoldMat}
      >
        <boxGeometry
          args={[filletWidth, innerH - (stepWidth + filletWidth) * 2, 0.024]}
        />
      </mesh>

      {/* ==================== 3. FOUR ORNATE BAROQUE CORNER CARTOUCHES ==================== */}
      {/* Top-Right */}
      <CornerOrnament
        x={width / 2 - 0.035}
        y={height / 2 - 0.035}
        rotZ={0}
        ornamentScale={ornamentScale}
        kit={kit}
        goldMat={goldMat}
        brightGoldMat={brightGoldMat}
        antiqueBronzeMat={antiqueBronzeMat}
      />
      {/* Top-Left */}
      <CornerOrnament
        x={-width / 2 + 0.035}
        y={height / 2 - 0.035}
        rotZ={Math.PI / 2}
        ornamentScale={ornamentScale}
        kit={kit}
        goldMat={goldMat}
        brightGoldMat={brightGoldMat}
        antiqueBronzeMat={antiqueBronzeMat}
      />
      {/* Bottom-Left */}
      <CornerOrnament
        x={-width / 2 + 0.035}
        y={-height / 2 + 0.035}
        rotZ={Math.PI}
        ornamentScale={ornamentScale}
        kit={kit}
        goldMat={goldMat}
        brightGoldMat={brightGoldMat}
        antiqueBronzeMat={antiqueBronzeMat}
      />
      {/* Bottom-Right */}
      <CornerOrnament
        x={width / 2 - 0.035}
        y={-height / 2 + 0.035}
        rotZ={-Math.PI / 2}
        ornamentScale={ornamentScale}
        kit={kit}
        goldMat={goldMat}
        brightGoldMat={brightGoldMat}
        antiqueBronzeMat={antiqueBronzeMat}
      />

      {/* ==================== 4. FOUR ROCOCO CENTER CREST MEDALLIONS ==================== */}
      {/* Top Crest */}
      <CenterCrestMedallion
        x={0}
        y={height / 2 - 0.038}
        rotZ={0}
        spanScale={hWingScale}
        ornamentScale={ornamentScale}
        kit={kit}
        goldMat={goldMat}
        brightGoldMat={brightGoldMat}
        antiqueBronzeMat={antiqueBronzeMat}
      />
      {/* Bottom Crest */}
      <CenterCrestMedallion
        x={0}
        y={-height / 2 + 0.038}
        rotZ={Math.PI}
        spanScale={hWingScale}
        ornamentScale={ornamentScale}
        kit={kit}
        goldMat={goldMat}
        brightGoldMat={brightGoldMat}
        antiqueBronzeMat={antiqueBronzeMat}
      />
      {/* Left Crest */}
      <CenterCrestMedallion
        x={-width / 2 + 0.038}
        y={0}
        rotZ={Math.PI / 2}
        spanScale={vWingScale}
        ornamentScale={ornamentScale}
        kit={kit}
        goldMat={goldMat}
        brightGoldMat={brightGoldMat}
        antiqueBronzeMat={antiqueBronzeMat}
      />
      {/* Right Crest */}
      <CenterCrestMedallion
        x={width / 2 - 0.038}
        y={0}
        rotZ={-Math.PI / 2}
        spanScale={vWingScale}
        ornamentScale={ornamentScale}
        kit={kit}
        goldMat={goldMat}
        brightGoldMat={brightGoldMat}
        antiqueBronzeMat={antiqueBronzeMat}
      />

      {/* ==================== 5. VIDEO OR EMPTY ARCHIVAL GALLERY INTERIOR ==================== */}
      <mesh position={[0, 0, 0.011]} material={matBoardMat} receiveShadow>
        <boxGeometry
          args={[innerW - stepWidth * 2, innerH - stepWidth * 2, 0.01]}
        />
      </mesh>
      <mesh position={[0, 0, 0.015]} material={antiqueBronzeMat}>
        <boxGeometry args={[canvasW + 0.012, canvasH + 0.012, 0.004]} />
      </mesh>
      {placement.videoSrc ? (
        <VideoCanvas
          src={placement.videoSrc}
          canvasW={canvasW}
          canvasH={canvasH}
          videoRotation={placement.videoRotation}
          forceMuted={placement.videoMuted}
        />
      ) : placement.imageSrc ? (
        <ImageCanvas
          src={placement.imageSrc}
          canvasW={canvasW}
          canvasH={canvasH}
          maxAniso={maxAniso}
          fallbackMat={emptyCanvasMat}
        />
      ) : (
        <mesh position={[0, 0, 0.018]} material={emptyCanvasMat} receiveShadow>
          <boxGeometry args={[canvasW, canvasH, 0.005]} />
        </mesh>
      )}

      {/* Small brass museum nameplate below the bottom crest */}
      <mesh
        position={[0, -height / 2 - 0.16, 0.008]}
        material={goldMat}
      >
        <boxGeometry args={[0.24, 0.052, 0.01]} />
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

  const kit = useMemo(() => createBaroqueAssetKit(maxAniso), [maxAniso]);

  const materials = useMemo(() => {
    const goldMat = new THREE.MeshStandardMaterial({
      map: kit.goldMap,
      normalMap: kit.goldNormalMap,
      roughnessMap: kit.goldRoughnessMap,
      color: '#D5A74B',
      metalness: 0.86,
      roughness: 0.32,
      envMapIntensity: 1.2,
    });

    const brightGoldMat = new THREE.MeshStandardMaterial({
      map: kit.goldMap,
      roughnessMap: kit.goldRoughnessMap,
      color: '#ECC368',
      metalness: 0.92,
      roughness: 0.22,
      envMapIntensity: 1.35,
    });

    const antiqueBronzeMat = new THREE.MeshStandardMaterial({
      color: '#6C4A1B',
      metalness: 0.72,
      roughness: 0.48,
      envMapIntensity: 0.9,
    });

    const matBoardMat = new THREE.MeshStandardMaterial({
      color: '#F3EFE7',
      roughness: 0.94,
      metalness: 0,
    });

    const emptyCanvasMat = new THREE.MeshStandardMaterial({
      color: '#E7E1D5',
      roughness: 0.96,
      metalness: 0,
    });

    return {
      goldMat,
      brightGoldMat,
      antiqueBronzeMat,
      matBoardMat,
      emptyCanvasMat,
    };
  }, [kit]);

  useEffect(() => {
    return () => {
      disposeBaroqueAssetKit(kit);
      materials.goldMat.dispose();
      materials.brightGoldMat.dispose();
      materials.antiqueBronzeMat.dispose();
      materials.matBoardMat.dispose();
      materials.emptyCanvasMat.dispose();
    };
  }, [kit, materials]);

  // Keep PALETTE imported reference clean if needed for future highlight tint
  void PALETTE;

  return (
    <group name="vintage-museum-frames">
      {placements.map((placement) => (
        <SingleBaroqueFrame
          key={placement.id}
          placement={placement}
          kit={kit}
          maxAniso={maxAniso}
          goldMat={materials.goldMat}
          brightGoldMat={materials.brightGoldMat}
          antiqueBronzeMat={materials.antiqueBronzeMat}
          matBoardMat={materials.matBoardMat}
          emptyCanvasMat={materials.emptyCanvasMat}
        />
      ))}
    </group>
  );
}

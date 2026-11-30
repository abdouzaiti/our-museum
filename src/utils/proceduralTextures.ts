import * as THREE from 'three';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function heightBufferToNormalCanvas(
  heights: Float32Array,
  size: number,
  strength: number,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return heights[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = sample(x - 1, y);
      const hR = sample(x + 1, y);
      const hU = sample(x, y - 1);
      const hD = sample(x, y + 1);

      const dx = (hL - hR) * strength;
      const dy = (hU - hD) * strength;
      const dz = 1.0;
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
  anisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createWoodFloorTextures(
  repeatX: number,
  repeatY: number,
  anisotropy = 8,
): PBRTextureSet {
  const size = 512;
  const rand = seededRandom(4217);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const heights = new Float32Array(size * size);

  // Warm oak/teak plank floor (#A77B52 base)
  const plankRows = 8;
  const plankH = size / plankRows;

  for (let row = 0; row < plankRows; row++) {
    const y0 = row * plankH;
    const cols = 2;
    const offset = (row % 2) * (size / 4);

    for (let c = -1; c <= cols; c++) {
      const x0 = c * (size / cols) + offset;
      const w = size / cols;

      const toneShift = (rand() - 0.5) * 18;
      const baseR = Math.min(255, Math.max(0, 167 + toneShift));
      const baseG = Math.min(255, Math.max(0, 123 + toneShift * 0.78));
      const baseB = Math.min(255, Math.max(0, 82 + toneShift * 0.58));

      aCtx.fillStyle = `rgb(${baseR | 0}, ${baseG | 0}, ${baseB | 0})`;
      aCtx.fillRect(x0, y0, w, plankH);

      const plankRough = Math.round(115 + (rand() - 0.5) * 26); // ~0.45 roughness
      rCtx.fillStyle = `rgb(${plankRough}, ${plankRough}, ${plankRough})`;
      rCtx.fillRect(x0, y0, w, plankH);

      // Fine wood grain lines along X
      for (let g = 0; g < 18; g++) {
        const gy = y0 + rand() * plankH;
        const alpha = 0.05 + rand() * 0.09;
        aCtx.strokeStyle =
          rand() > 0.4
            ? `rgba(74, 48, 28, ${alpha})`
            : `rgba(212, 174, 134, ${alpha * 0.8})`;
        aCtx.lineWidth = 0.8 + rand() * 1.6;
        aCtx.beginPath();
        aCtx.moveTo(x0, gy);
        aCtx.bezierCurveTo(
          x0 + w * 0.33,
          gy + (rand() - 0.5) * 4,
          x0 + w * 0.66,
          gy + (rand() - 0.5) * 4,
          x0 + w,
          gy,
        );
        aCtx.stroke();
      }

      // Plank seams (dark groove)
      aCtx.strokeStyle = 'rgba(58, 37, 22, 0.75)';
      aCtx.lineWidth = 2;
      aCtx.strokeRect(x0, y0, w, plankH);

      rCtx.strokeStyle = 'rgb(215, 215, 215)';
      rCtx.lineWidth = 2;
      rCtx.strokeRect(x0, y0, w, plankH);
    }
  }

  // Populate height buffer from grain & plank grooves
  const aData = aCtx.getImageData(0, 0, size, size).data;
  for (let y = 0; y < size; y++) {
    const inRow = y % plankH;
    const isHSeam = inRow < 2 || inRow > plankH - 2;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const lum = (aData[idx] * 0.3 + aData[idx + 1] * 0.59 + aData[idx + 2] * 0.11) / 255;
      heights[y * size + x] = isHSeam ? 0.15 : 0.65 + lum * 0.35;
    }
  }

  const normalCanvas = heightBufferToNormalCanvas(heights, size, 1.8);

  return {
    map: configureTexture(albedoCanvas, repeatX, repeatY, true, anisotropy),
    normalMap: configureTexture(normalCanvas, repeatX, repeatY, false, anisotropy),
    roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false, anisotropy),
  };
}

export function createDarkWalnutTextures(
  repeatX = 1,
  repeatY = 1,
  anisotropy = 8,
): PBRTextureSet {
  const size = 512;
  const rand = seededRandom(8891);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Rich vintage walnut (#493326)
  aCtx.fillStyle = '#493326';
  aCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = 'rgb(112, 112, 112)';
  rCtx.fillRect(0, 0, size, size);

  // Vertical grain cathedral fibers
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const dark = rand() > 0.35;
    aCtx.strokeStyle = dark
      ? `rgba(34, 21, 14, ${0.14 + rand() * 0.18})`
      : `rgba(105, 74, 54, ${0.1 + rand() * 0.12})`;
    aCtx.lineWidth = 1 + rand() * 2.5;
    aCtx.beginPath();
    aCtx.moveTo(x, 0);
    aCtx.bezierCurveTo(
      x + (rand() - 0.5) * 16,
      size * 0.33,
      x + (rand() - 0.5) * 16,
      size * 0.66,
      x + (rand() - 0.5) * 8,
      size,
    );
    aCtx.stroke();

    rCtx.strokeStyle = dark ? 'rgb(138, 138, 138)' : 'rgb(96, 96, 96)';
    rCtx.lineWidth = 1.5;
    rCtx.beginPath();
    rCtx.moveTo(x, 0);
    rCtx.lineTo(x, size);
    rCtx.stroke();
  }

  const aData = aCtx.getImageData(0, 0, size, size).data;
  const heights = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    heights[i] = aData[i * 4] / 255;
  }
  const normalCanvas = heightBufferToNormalCanvas(heights, size, 1.4);

  return {
    map: configureTexture(albedoCanvas, repeatX, repeatY, true, anisotropy),
    normalMap: configureTexture(normalCanvas, repeatX, repeatY, false, anisotropy),
    roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false, anisotropy),
  };
}

export function createPlasterWallTextures(
  repeatX = 4,
  repeatY = 2,
  anisotropy = 4,
): PBRTextureSet {
  const size = 256;
  const rand = seededRandom(1337);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Warm museum alabaster (#F7F6F2)
  aCtx.fillStyle = '#F7F6F2';
  aCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = 'rgb(218, 218, 218)';
  rCtx.fillRect(0, 0, size, size);

  const heights = new Float32Array(size * size);
  const aImg = aCtx.getImageData(0, 0, size, size);
  const rImg = rCtx.getImageData(0, 0, size, size);

  for (let i = 0; i < size * size; i++) {
    const grain = (rand() - 0.5) * 7;
    aImg.data[i * 4] = Math.min(255, Math.max(0, 247 + grain));
    aImg.data[i * 4 + 1] = Math.min(255, Math.max(0, 246 + grain));
    aImg.data[i * 4 + 2] = Math.min(255, Math.max(0, 242 + grain));

    const rVal = Math.min(255, Math.max(190, 222 + grain * 2));
    rImg.data[i * 4] = rVal;
    rImg.data[i * 4 + 1] = rVal;
    rImg.data[i * 4 + 2] = rVal;

    heights[i] = 0.5 + (grain / 14) * 0.5;
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normalCanvas = heightBufferToNormalCanvas(heights, size, 0.9);

  return {
    map: configureTexture(albedoCanvas, repeatX, repeatY, true, anisotropy),
    normalMap: configureTexture(normalCanvas, repeatX, repeatY, false, anisotropy),
    roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false, anisotropy),
  };
}

export function disposePBRTextureSet(set: PBRTextureSet): void {
  set.map.dispose();
  set.normalMap.dispose();
  set.roughnessMap.dispose();
}

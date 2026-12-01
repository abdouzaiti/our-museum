import * as THREE from 'three';

export interface BaroqueAssetKit {
  cornerCartoucheGeo: THREE.ExtrudeGeometry;
  cornerScrollLeftGeo: THREE.TubeGeometry;
  cornerScrollRightGeo: THREE.TubeGeometry;
  medallionShellGeo: THREE.ExtrudeGeometry;
  medallionWingLeftGeo: THREE.TubeGeometry;
  medallionWingRightGeo: THREE.TubeGeometry;
  rosetteGeo: THREE.SphereGeometry;
  goldMap: THREE.CanvasTexture;
  goldRoughnessMap: THREE.CanvasTexture;
  goldNormalMap: THREE.CanvasTexture;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createGildedGoldCanvasTextures(anisotropy: number) {
  const size = 256;
  const rand = seededRand(9071);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = size;
  normalCanvas.height = size;
  const nCtx = normalCanvas.getContext('2d')!;

  // Antique gilded gold leaf base
  aCtx.fillStyle = '#CFA144';
  aCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = 'rgb(74, 74, 74)'; // ~0.29 roughness
  rCtx.fillRect(0, 0, size, size);

  nCtx.fillStyle = 'rgb(128, 128, 255)';
  nCtx.fillRect(0, 0, size, size);

  // Subtle gold-leaf patina mottling & brushed strokes
  for (let i = 0; i < 360; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 18;
    const darkPatina = rand() > 0.62;
    aCtx.fillStyle = darkPatina
      ? `rgba(118, 78, 24, ${0.08 + rand() * 0.14})`
      : `rgba(246, 212, 126, ${0.08 + rand() * 0.14})`;
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();

    const rv = darkPatina ? 115 : 54;
    rCtx.fillStyle = `rgba(${rv}, ${rv}, ${rv}, 0.28)`;
    rCtx.beginPath();
    rCtx.arc(x, y, r, 0, Math.PI * 2);
    rCtx.fill();
  }

  for (let i = 0; i < 180; i++) {
    const y = rand() * size;
    aCtx.strokeStyle = `rgba(90, 58, 16, ${0.06 + rand() * 0.08})`;
    aCtx.lineWidth = 0.7 + rand() * 1.2;
    aCtx.beginPath();
    aCtx.moveTo(0, y);
    aCtx.lineTo(size, y + (rand() - 0.5) * 6);
    aCtx.stroke();

    const nx = Math.round(115 + rand() * 26);
    const ny = Math.round(115 + rand() * 26);
    nCtx.strokeStyle = `rgb(${nx}, ${ny}, 255)`;
    nCtx.lineWidth = 1;
    nCtx.beginPath();
    nCtx.moveTo(0, y);
    nCtx.lineTo(size, y);
    nCtx.stroke();
  }

  const goldMap = new THREE.CanvasTexture(albedoCanvas);
  goldMap.colorSpace = THREE.SRGBColorSpace;
  goldMap.wrapS = THREE.RepeatWrapping;
  goldMap.wrapT = THREE.RepeatWrapping;
  goldMap.anisotropy = anisotropy;

  const goldRoughnessMap = new THREE.CanvasTexture(roughCanvas);
  goldRoughnessMap.wrapS = THREE.RepeatWrapping;
  goldRoughnessMap.wrapT = THREE.RepeatWrapping;
  goldRoughnessMap.anisotropy = anisotropy;

  const goldNormalMap = new THREE.CanvasTexture(normalCanvas);
  goldNormalMap.wrapS = THREE.RepeatWrapping;
  goldNormalMap.wrapT = THREE.RepeatWrapping;
  goldNormalMap.anisotropy = anisotropy;

  return { goldMap, goldRoughnessMap, goldNormalMap };
}

function createCornerCartoucheGeometry(): THREE.ExtrudeGeometry {
  // Ornate baroque scalloped corner leaf silhouette (oriented outward in +X/+Y corner)
  const s = new THREE.Shape();
  s.moveTo(-0.07, -0.07);
  s.quadraticCurveTo(-0.08, 0.02, -0.04, 0.08);
  s.quadraticCurveTo(0.01, 0.115, 0.055, 0.095);
  s.quadraticCurveTo(0.11, 0.125, 0.125, 0.115);
  s.quadraticCurveTo(0.13, 0.07, 0.1, 0.045);
  s.quadraticCurveTo(0.12, -0.005, 0.085, -0.045);
  s.quadraticCurveTo(0.02, -0.085, -0.07, -0.07);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 14,
  });
  return geo;
}

function createMedallionShellGeometry(): THREE.ExtrudeGeometry {
  // Prominent baroque center crest cartouche (like top/bottom/side crests in reference)
  const s = new THREE.Shape();
  s.moveTo(-0.11, -0.035);
  s.quadraticCurveTo(-0.125, 0.02, -0.07, 0.055);
  s.quadraticCurveTo(-0.035, 0.085, 0, 0.095);
  s.quadraticCurveTo(0.035, 0.085, 0.07, 0.055);
  s.quadraticCurveTo(0.125, 0.02, 0.11, -0.035);
  s.quadraticCurveTo(0.05, -0.06, 0, -0.052);
  s.quadraticCurveTo(-0.05, -0.06, -0.11, -0.035);

  return new THREE.ExtrudeGeometry(s, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.013,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 16,
  });
}

function createScrollTube(
  points: Array<[number, number, number]>,
  radius: number,
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );
  return new THREE.TubeGeometry(curve, 20, radius, 8, false);
}

export function createBaroqueAssetKit(anisotropy: number): BaroqueAssetKit {
  const { goldMap, goldRoughnessMap, goldNormalMap } =
    createGildedGoldCanvasTextures(anisotropy);

  const cornerCartoucheGeo = createCornerCartoucheGeometry();
  const medallionShellGeo = createMedallionShellGeometry();

  // Symmetric curling scroll tendrils for corners
  const cornerScrollLeftGeo = createScrollTube(
    [
      [-0.02, 0.02, 0.04],
      [-0.08, 0.07, 0.062],
      [-0.02, 0.115, 0.056],
      [0.05, 0.095, 0.064],
      [0.085, 0.055, 0.052],
    ],
    0.014,
  );

  const cornerScrollRightGeo = createScrollTube(
    [
      [0.02, -0.02, 0.04],
      [0.07, -0.08, 0.062],
      [0.115, -0.02, 0.056],
      [0.095, 0.05, 0.064],
      [0.055, 0.085, 0.052],
    ],
    0.014,
  );

  // Sweeping S-scroll wings flanking each center crest medallion
  const medallionWingLeftGeo = createScrollTube(
    [
      [-0.015, 0.045, 0.052],
      [-0.075, 0.068, 0.066],
      [-0.16, 0.032, 0.052],
      [-0.26, 0.048, 0.045],
      [-0.32, 0.01, 0.038],
    ],
    0.015,
  );

  const medallionWingRightGeo = createScrollTube(
    [
      [0.015, 0.045, 0.052],
      [0.075, 0.068, 0.066],
      [0.16, 0.032, 0.052],
      [0.26, 0.048, 0.045],
      [0.32, 0.01, 0.038],
    ],
    0.015,
  );

  const rosetteGeo = new THREE.SphereGeometry(0.016, 10, 10);

  return {
    cornerCartoucheGeo,
    cornerScrollLeftGeo,
    cornerScrollRightGeo,
    medallionShellGeo,
    medallionWingLeftGeo,
    medallionWingRightGeo,
    rosetteGeo,
    goldMap,
    goldRoughnessMap,
    goldNormalMap,
  };
}

export function disposeBaroqueAssetKit(kit: BaroqueAssetKit): void {
  kit.cornerCartoucheGeo.dispose();
  kit.cornerScrollLeftGeo.dispose();
  kit.cornerScrollRightGeo.dispose();
  kit.medallionShellGeo.dispose();
  kit.medallionWingLeftGeo.dispose();
  kit.medallionWingRightGeo.dispose();
  kit.rosetteGeo.dispose();
  kit.goldMap.dispose();
  kit.goldRoughnessMap.dispose();
  kit.goldNormalMap.dispose();
}

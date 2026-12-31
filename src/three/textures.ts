import * as THREE from 'three';

/**
 * Generates seamless-feel procedural PBR textures (albedo, bump, roughness)
 * via offscreen HTMLCanvasElement so the cathedral marble, gilded brass,
 * fluted velvet, and soft bokeh sprites render crisply with zero external loads.
 */

function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeValueNoise(gridSize: number, seed: number) {
  const rng = seededRandom(seed);
  const grid = new Float32Array(gridSize * gridSize);
  for (let i = 0; i < grid.length; i++) grid[i] = rng();

  const sample = (x: number, y: number) => {
    const xi = ((Math.floor(x) % gridSize) + gridSize) % gridSize;
    const yi = ((Math.floor(y) % gridSize) + gridSize) % gridSize;
    const x1 = (xi + 1) % gridSize;
    const y1 = (yi + 1) % gridSize;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = grid[yi * gridSize + xi];
    const b = grid[yi * gridSize + x1];
    const c = grid[y1 * gridSize + xi];
    const d = grid[y1 * gridSize + x1];
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  };

  return (u: number, v: number) => {
    let val = 0;
    let amp = 0.5;
    let freq = 2;
    for (let o = 0; o < 4; o++) {
      val += sample(u * freq * gridSize * 0.25, v * freq * gridSize * 0.25) * amp;
      freq *= 2;
      amp *= 0.5;
    }
    return val;
  };
}

export interface MarbleTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const marbleCache = new Map<string, MarbleTextureSet>();

export function createMarbleTextures(
  baseHex: string,
  veinHex: string,
  goldHex = '#d9a47a',
  repeatX = 3,
  repeatY = 3,
  seed = 42
): MarbleTextureSet {
  const key = `${baseHex}|${veinHex}|${goldHex}|${repeatX}|${repeatY}|${seed}`;
  const cached = marbleCache.get(key);
  if (cached) return cached;

  const size = 512;
  const fbm = makeValueNoise(16, seed);
  const fbm2 = makeValueNoise(16, seed + 99);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const base = new THREE.Color(baseHex);
  const vein = new THREE.Color(veinHex);
  const gold = new THREE.Color(goldHex);

  const cImg = cCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const n1 = fbm(u, v);
      const n2 = fbm2(u + 0.35, v + 0.17);
      const wave = Math.abs(Math.sin((u * 2.2 + v * 1.4 + n1 * 2.15) * Math.PI));
      const fineVein = Math.pow(Math.max(0, 1 - wave), 10);
      const goldTrace = Math.pow(Math.max(0, 1 - Math.abs(Math.sin((u * 1.5 - v * 2.1 + n2 * 2.6) * Math.PI))), 28);

      const shade = 0.88 + n1 * 0.24;
      const r = THREE.MathUtils.clamp(
        base.r * shade * (1 - fineVein * 0.65) + vein.r * fineVein * 0.65 + gold.r * goldTrace * 0.78,
        0,
        1
      );
      const g = THREE.MathUtils.clamp(
        base.g * shade * (1 - fineVein * 0.65) + vein.g * fineVein * 0.65 + gold.g * goldTrace * 0.78,
        0,
        1
      );
      const b = THREE.MathUtils.clamp(
        base.b * shade * (1 - fineVein * 0.65) + vein.b * fineVein * 0.65 + gold.b * goldTrace * 0.78,
        0,
        1
      );

      const idx = (y * size + x) * 4;
      cImg.data[idx] = Math.round(r * 255);
      cImg.data[idx + 1] = Math.round(g * 255);
      cImg.data[idx + 2] = Math.round(b * 255);
      cImg.data[idx + 3] = 255;

      // Subtle glossy marble with rougher veins and super-glossy gold inlays
      const rough = Math.round(
        THREE.MathUtils.clamp(55 + n2 * 48 + fineVein * 55 - goldTrace * 35, 18, 220)
      );
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;

      const bump = Math.round(THREE.MathUtils.clamp(128 + (n1 - 0.5) * 40 - fineVein * 60 + goldTrace * 40, 0, 255));
      bImg.data[idx] = bump;
      bImg.data[idx + 1] = bump;
      bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const configure = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 4;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const set: MarbleTextureSet = {
    map: configure(colorCanvas, true),
    roughnessMap: configure(roughCanvas, false),
    bumpMap: configure(bumpCanvas, false),
  };
  marbleCache.set(key, set);
  return set;
}

let cachedBokeh: THREE.CanvasTexture | null = null;
export function createBokehTexture(): THREE.CanvasTexture {
  if (cachedBokeh) return cachedBokeh;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.22, 'rgba(255, 235, 240, 0.85)');
  grad.addColorStop(0.5, 'rgba(255, 180, 200, 0.25)');
  grad.addColorStop(1.0, 'rgba(255, 120, 150, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedBokeh = tex;
  return tex;
}

export function createDoorPlaqueTexture(number: string, title: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle translucent dark glass backing with hairline gold border
  const grad = ctx.createLinearGradient(0, 0, 768, 256);
  grad.addColorStop(0, 'rgba(18, 6, 12, 0.82)');
  grad.addColorStop(0.5, 'rgba(32, 11, 20, 0.9)');
  grad.addColorStop(1, 'rgba(18, 6, 12, 0.82)');
  ctx.fillStyle = grad;

  const r = 24;
  ctx.beginPath();
  ctx.roundRect(14, 18, 740, 220, r);
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Room number
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = accent;
  ctx.letterSpacing = '6px';
  ctx.fillText(`ROOM ${number}`, 384, 78);

  // Title (auto-wrap if long)
  ctx.fillStyle = '#fff5f2';
  const maxWidth = 660;
  const words = title.split(' ');
  const lines: string[] = [];
  ctx.font = '400 54px "Cormorant Garamond", Georgia, serif';
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  if (lines.length === 1) {
    ctx.fillText(lines[0], 384, 148);
  } else {
    ctx.font = '400 44px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(lines[0], 384, 128);
    ctx.fillText(lines.slice(1).join(' '), 384, 178);
  }

  // Delicate hairline ornament
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(270, 208);
  ctx.lineTo(498, 208);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createPlaceholderPhotoTexture(title: string, subtitle: string, accent: string, bg: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 600;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(400, 260, 40, 400, 300, 520);
  grad.addColorStop(0, accent);
  grad.addColorStop(0.55, bg);
  grad.addColorStop(1, '#090306');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 800, 600);

  // Subtle soft vignette border
  ctx.strokeStyle = 'rgba(255, 240, 232, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, 728, 528);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 245, 240, 0.92)';
  ctx.font = '400 48px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, 400, 290);

  ctx.fillStyle = 'rgba(255, 230, 220, 0.72)';
  ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 400, 344);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createRadialGlowTexture(innerColor = 'rgba(255, 225, 210, 1)', midColor = 'rgba(230, 80, 110, 0.4)'): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, innerColor);
  grad.addColorStop(0.35, midColor);
  grad.addColorStop(0.75, 'rgba(180, 30, 60, 0.08)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

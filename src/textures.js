import * as THREE from 'three';

const paperTextureCache = new Map();
const ribbonTextureCache = new Map();
let sharedPaperBumpTexture = null;
let sharedBrassColorTexture = null;
let sharedBrassRoughnessTexture = null;

function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createSeededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toThreeColor(value, fallback = '#fbf5e8') {
  if (value instanceof THREE.Color) return value.clone();
  try {
    return new THREE.Color(value ?? fallback);
  } catch {
    return new THREE.Color(fallback);
  }
}

function getSharedPaperBumpTexture() {
  if (sharedPaperBumpTexture) return sharedPaperBumpTexture;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(42071);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle paper tooth noise
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = 128 + Math.round((rand() - 0.5) * 34);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  // Fine cellulose fibers
  ctx.lineWidth = 0.85;
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const angle = rand() * Math.PI * 2;
    const len = 4 + rand() * 14;
    const shade = rand() > 0.5 ? 164 : 96;
    ctx.strokeStyle = `rgba(${shade}, ${shade}, ${shade}, 0.24)`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  sharedPaperBumpTexture = tex;
  return tex;
}

function getPaperColorTexture(colorHex, washColor, grainStrength) {
  const baseColor = toThreeColor(colorHex, '#fbf5e8');
  const washCol = washColor ? toThreeColor(washColor) : null;
  const key = `${baseColor.getHexString()}_${washCol ? washCol.getHexString() : 'auto'}_${grainStrength.toFixed(3)}`;

  if (paperTextureCache.has(key)) {
    return paperTextureCache.get(key);
  }

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(hashString(key));

  // Base fill
  ctx.fillStyle = `#${baseColor.getHexString()}`;
  ctx.fillRect(0, 0, size, size);

  // Soft watercolor wash clouds
  const wash1 = washCol
    ? washCol.clone()
    : baseColor.clone().offsetHSL(0.012, 0.04, -0.055);
  const wash2 = baseColor.clone().offsetHSL(-0.01, -0.02, 0.045);

  for (let i = 0; i < 8; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const r = size * (0.28 + rand() * 0.42);
    const col = i % 2 === 0 ? wash1 : wash2;
    const alpha = Math.min(0.28, 0.08 + grainStrength * 1.15);
    const grad = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
    grad.addColorStop(
      0,
      `rgba(${Math.round(col.r * 255)}, ${Math.round(col.g * 255)}, ${Math.round(col.b * 255)}, ${alpha})`
    );
    grad.addColorStop(
      1,
      `rgba(${Math.round(col.r * 255)}, ${Math.round(col.g * 255)}, ${Math.round(col.b * 255)}, 0)`
    );
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  // Subtle pixel grain
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  const deltaMax = Math.max(4, Math.round(grainStrength * 155));
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * deltaMax;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n * 0.96));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n * 0.9));
  }
  ctx.putImageData(imgData, 0, 0);

  // Fine fibrous strands
  const darkFiber = baseColor.clone().multiplyScalar(0.74);
  const lightFiber = baseColor.clone().lerp(new THREE.Color(0xffffff), 0.35);
  const fiberCount = Math.round(220 + grainStrength * 1200);
  ctx.lineWidth = 0.75;
  for (let i = 0; i < fiberCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const angle = rand() * Math.PI * 2;
    const len = 3 + rand() * 11;
    const col = rand() > 0.45 ? darkFiber : lightFiber;
    const alpha = Math.min(0.26, 0.06 + grainStrength * 0.9);
    ctx.strokeStyle = `rgba(${Math.round(col.r * 255)}, ${Math.round(col.g * 255)}, ${Math.round(col.b * 255)}, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Delicate cellulose speckles
  const speckCount = Math.round(120 + grainStrength * 900);
  for (let i = 0; i < speckCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.45 + rand() * 1.1;
    const isWarm = rand() > 0.35;
    ctx.fillStyle = isWarm
      ? `rgba(74, 54, 36, ${Math.min(0.22, 0.04 + grainStrength * 0.8)})`
      : `rgba(255, 250, 238, ${Math.min(0.24, 0.05 + grainStrength * 0.85)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  tex.needsUpdate = true;

  paperTextureCache.set(key, tex);
  return tex;
}

function getBrassTextures() {
  if (sharedBrassColorTexture && sharedBrassRoughnessTexture) {
    return {
      map: sharedBrassColorTexture,
      roughnessMap: sharedBrassRoughnessTexture,
    };
  }

  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  const rand = createSeededRandom(91823);

  // Rich antique brass gradient
  const grad = cCtx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#c69a50');
  grad.addColorStop(0.35, '#dfb974');
  grad.addColorStop(0.65, '#b68942');
  grad.addColorStop(1, '#d3ad67');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#525252';
  rCtx.fillRect(0, 0, size, size);

  // Horizontal brushed metallic streaks
  for (let i = 0; i < 650; i++) {
    const y = rand() * size;
    const x = rand() * size;
    const len = 24 + rand() * 120;
    const bright = rand() > 0.5;
    cCtx.strokeStyle = bright
      ? `rgba(255, 236, 190, ${0.06 + rand() * 0.12})`
      : `rgba(92, 62, 22, ${0.06 + rand() * 0.12})`;
    cCtx.lineWidth = 0.6 + rand() * 1.1;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + len, y + (rand() - 0.5) * 2);
    cCtx.stroke();

    const rShade = bright ? 62 : 108;
    rCtx.strokeStyle = `rgba(${rShade}, ${rShade}, ${rShade}, 0.25)`;
    rCtx.lineWidth = 0.8 + rand() * 1.2;
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.lineTo(x + len, y);
    rCtx.stroke();
  }

  // Subtle patina warmth
  for (let i = 0; i < 6; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const r = 40 + rand() * 75;
    const pGrad = cCtx.createRadialGradient(cx, cy, 4, cx, cy, r);
    pGrad.addColorStop(0, 'rgba(116, 78, 28, 0.12)');
    pGrad.addColorStop(1, 'rgba(116, 78, 28, 0)');
    cCtx.fillStyle = pGrad;
    cCtx.fillRect(0, 0, size, size);
  }

  sharedBrassColorTexture = new THREE.CanvasTexture(colorCanvas);
  sharedBrassColorTexture.colorSpace = THREE.SRGBColorSpace;
  sharedBrassColorTexture.wrapS = THREE.RepeatWrapping;
  sharedBrassColorTexture.wrapT = THREE.RepeatWrapping;
  sharedBrassColorTexture.needsUpdate = true;

  sharedBrassRoughnessTexture = new THREE.CanvasTexture(roughCanvas);
  sharedBrassRoughnessTexture.wrapS = THREE.RepeatWrapping;
  sharedBrassRoughnessTexture.wrapT = THREE.RepeatWrapping;
  sharedBrassRoughnessTexture.needsUpdate = true;

  return {
    map: sharedBrassColorTexture,
    roughnessMap: sharedBrassRoughnessTexture,
  };
}

function getRibbonTexture(colorHex) {
  const baseColor = toThreeColor(colorHex, '#b33939');
  const key = baseColor.getHexString();
  if (ribbonTextureCache.has(key)) return ribbonTextureCache.get(key);

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = `#${key}`;
  ctx.fillRect(0, 0, size, size);

  // Subtle silk satin sheen gradient across width
  const sheen = ctx.createLinearGradient(0, 0, 0, size);
  sheen.addColorStop(0, 'rgba(35, 8, 8, 0.22)');
  sheen.addColorStop(0.28, 'rgba(255, 228, 218, 0.14)');
  sheen.addColorStop(0.5, 'rgba(255, 240, 232, 0.2)');
  sheen.addColorStop(0.75, 'rgba(255, 224, 214, 0.1)');
  sheen.addColorStop(1, 'rgba(35, 8, 8, 0.25)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, size, size);

  // Fine woven silk ribs
  ctx.lineWidth = 1;
  for (let x = 0; x < size; x += 3) {
    ctx.strokeStyle = x % 6 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(20,0,0,0.08)';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y < size; y += 4) {
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  // Woven edge selvedge accent
  ctx.strokeStyle = 'rgba(255, 232, 200, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.lineTo(size, 5);
  ctx.moveTo(0, size - 5);
  ctx.lineTo(size, size - 5);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.needsUpdate = true;

  ribbonTextureCache.set(key, tex);
  return tex;
}

/**
 * Creates a tactile cardstock MeshStandardMaterial with cached procedural
 * paper grain, watercolor wash, and cellulose speckles.
 */
export function createPaperMaterial(colorHex = '#fbf5e8', options = {}) {
  const {
    washColor = null,
    grainStrength = 0.08,
    roughness = 0.88,
    metalness = 0.02,
    side = THREE.DoubleSide,
    transparent = false,
    opacity = 1,
    emissive = 0x000000,
    emissiveIntensity = 0,
  } = options;

  const map = getPaperColorTexture(colorHex, washColor, grainStrength);
  const bumpMap = getSharedPaperBumpTexture();

  return new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map,
    bumpMap,
    bumpScale: 0.008 + grainStrength * 0.05,
    roughness,
    metalness,
    side,
    transparent,
    opacity,
    emissive: toThreeColor(emissive, '#000000'),
    emissiveIntensity,
  });
}

/**
 * Creates a gleaming antique brass MeshStandardMaterial with subtle brushed
 * metallic grain.
 */
export function createBrassMaterial(options = {}) {
  const { map, roughnessMap } = getBrassTextures();
  const {
    color = 0xd9b675,
    metalness = 0.78,
    roughness = 0.28,
    emissive = 0x3a2608,
    emissiveIntensity = 0.15,
    side = THREE.FrontSide,
    transparent = false,
    opacity = 1,
  } = options;

  return new THREE.MeshStandardMaterial({
    color: toThreeColor(color, '#d9b675'),
    map,
    roughnessMap,
    metalness,
    roughness,
    emissive: toThreeColor(emissive, '#3a2608'),
    emissiveIntensity,
    side,
    transparent,
    opacity,
  });
}

/**
 * Creates a satiny silk ribbon MeshStandardMaterial with subtle woven sheen.
 */
export function createRibbonMaterial(colorHex = '#b33939') {
  const map = getRibbonTexture(colorHex);
  return new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map,
    roughness: 0.36,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });
}

/**
 * Extrudes a THREE.Shape into thick cardstock with a crisp micro-bevel and
 * shadow flags enabled. Centered around z = 0 for easy hinge alignment.
 */
export function createPaperCutout(shape, depth = 0.04, material, bevel = true) {
  const bevelThickness = bevel ? Math.min(0.007, depth * 0.22) : 0;
  const bevelSize = bevel ? Math.min(0.007, depth * 0.22) : 0;

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel,
    bevelThickness,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 16,
  });

  geometry.translate(0, 0, -depth * 0.5);
  geometry.computeVertexNormals();

  const mat = material || createPaperMaterial('#fbf5e8');
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Creates a tiny domed antique brass pin/brad mesh (base at y = 0, dome along +y).
 */
export function createBrassBrad(radius = 0.075) {
  const h = radius * 0.42;
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius * 1.06, 0),
    new THREE.Vector2(radius * 1.06, h * 0.22),
    new THREE.Vector2(radius * 0.94, h * 0.36),
    new THREE.Vector2(radius * 0.72, h * 0.74),
    new THREE.Vector2(radius * 0.38, h * 0.95),
    new THREE.Vector2(0, h),
  ];

  const geometry = new THREE.LatheGeometry(pts, 18);
  const mesh = new THREE.Mesh(geometry, createBrassMaterial());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

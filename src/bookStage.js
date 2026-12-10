import * as THREE from 'three';
import {
  createBrassBrad,
  createBrassMaterial,
  createPaperMaterial,
  createRibbonMaterial,
} from './textures.js';

function createWalnutTexture() {
  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Deep warm walnut base
  ctx.fillStyle = '#2b211a';
  ctx.fillRect(0, 0, width, height);

  // Subtle horizontal wood grain bands
  for (let y = 0; y < height; y++) {
    const wave =
      Math.sin(y * 0.055) * 0.5 +
      Math.sin(y * 0.13 + 1.4) * 0.3 +
      Math.sin(y * 0.29 + 0.7) * 0.2;
    const tone = Math.round(wave * 10);
    ctx.fillStyle = `rgba(${48 + tone}, ${34 + Math.round(tone * 0.75)}, ${25 + Math.round(tone * 0.55)}, 0.45)`;
    ctx.fillRect(0, y, width, 1.5);
  }

  // Fine dark grain streaks
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 420; i++) {
    const y = rand() * height;
    const x = rand() * width;
    const len = 40 + rand() * 180;
    ctx.strokeStyle =
      rand() > 0.35 ? 'rgba(20, 13, 9, 0.22)' : 'rgba(84, 58, 40, 0.14)';
    ctx.lineWidth = 0.7 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + len * 0.5,
      y + (rand() - 0.5) * 6,
      x + len,
      y + (rand() - 0.5) * 3
    );
    ctx.stroke();
  }

  // Soft warm vignette
  const vignette = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    width * 0.14,
    width * 0.5,
    height * 0.5,
    width * 0.65
  );
  vignette.addColorStop(0, 'rgba(72, 52, 38, 0.14)');
  vignette.addColorStop(1, 'rgba(14, 9, 6, 0.38)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.needsUpdate = true;
  return tex;
}

function createSpreadTexture() {
  const width = 1024;
  const height = 768;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Warm cream cardstock base
  ctx.fillStyle = '#fbf5e8';
  ctx.fillRect(0, 0, width, height);

  // Subtle warm watercolor wash around borders
  const wash = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    width * 0.18,
    width * 0.5,
    height * 0.5,
    width * 0.62
  );
  wash.addColorStop(0, 'rgba(255, 252, 244, 0.2)');
  wash.addColorStop(0.75, 'rgba(240, 226, 200, 0.14)');
  wash.addColorStop(1, 'rgba(210, 188, 154, 0.32)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);

  // Fine cellulose paper texture
  let seed = 88421;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 1800; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const angle = rand() * Math.PI * 2;
    const len = 4 + rand() * 14;
    ctx.strokeStyle =
      rand() > 0.45
        ? 'rgba(138, 114, 84, 0.065)'
        : 'rgba(255, 252, 246, 0.14)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }
  for (let i = 0; i < 900; i++) {
    const x = rand() * width;
    const y = rand() * height;
    ctx.fillStyle =
      rand() > 0.4 ? 'rgba(116, 90, 62, 0.08)' : 'rgba(255, 250, 240, 0.15)';
    ctx.beginPath();
    ctx.arc(x, y, 0.6 + rand() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle center gutter/crease shadow along x = width/2
  const creaseGrad = ctx.createLinearGradient(
    width * 0.455,
    0,
    width * 0.545,
    0
  );
  creaseGrad.addColorStop(0, 'rgba(92, 68, 44, 0)');
  creaseGrad.addColorStop(0.36, 'rgba(92, 68, 44, 0.09)');
  creaseGrad.addColorStop(0.5, 'rgba(72, 50, 30, 0.24)');
  creaseGrad.addColorStop(0.64, 'rgba(92, 68, 44, 0.09)');
  creaseGrad.addColorStop(1, 'rgba(92, 68, 44, 0)');
  ctx.fillStyle = creaseGrad;
  ctx.fillRect(width * 0.455, 0, width * 0.09, height);

  // Printed botanical double-rule margin border
  const mOuter = 36;
  const mInner = 45;
  ctx.strokeStyle = 'rgba(154, 120, 74, 0.44)';
  ctx.lineWidth = 2;
  ctx.strokeRect(mOuter, mOuter, width - mOuter * 2, height - mOuter * 2);

  ctx.strokeStyle = 'rgba(154, 120, 74, 0.26)';
  ctx.lineWidth = 1;
  ctx.strokeRect(mInner, mInner, width - mInner * 2, height - mInner * 2);

  // Delicate center fold stitch line
  ctx.save();
  ctx.setLineDash([7, 9]);
  ctx.strokeStyle = 'rgba(130, 98, 62, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(width * 0.5, mOuter);
  ctx.lineTo(width * 0.5, height - mOuter);
  ctx.stroke();
  ctx.restore();

  // Tiny corner diamond flourishes
  const corners = [
    [mInner + 14, mInner + 14],
    [width - mInner - 14, mInner + 14],
    [mInner + 14, height - mInner - 14],
    [width - mInner - 14, height - mInner - 14],
  ];
  ctx.fillStyle = 'rgba(168, 128, 70, 0.42)';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx + 6, cy);
    ctx.lineTo(cx, cy + 6);
    ctx.lineTo(cx - 6, cy);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createPageEdgeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#eadcc2';
  ctx.fillRect(0, 0, 128, 128);

  for (let y = 0; y < 128; y += 3) {
    ctx.fillStyle =
      y % 6 === 0 ? 'rgba(150, 126, 94, 0.26)' : 'rgba(255, 250, 238, 0.3)';
    ctx.fillRect(0, y, 128, 1.3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.needsUpdate = true;
  return tex;
}

function createStarSpriteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, size * 0.48);
  grad.addColorStop(0, 'rgba(255, 248, 224, 1)');
  grad.addColorStop(0.28, 'rgba(244, 212, 140, 0.72)');
  grad.addColorStop(0.65, 'rgba(223, 180, 100, 0.16)');
  grad.addColorStop(1, 'rgba(223, 180, 100, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the physical open pop-up book resting over a dark walnut backdrop,
 * along with warm daylight / golden-hour dusk lighting and starfield.
 */
export function createBookStage(scene) {
  const group = new THREE.Group();
  group.name = 'bookStage';
  scene.add(group);

  // Scene atmosphere (interpolated in updateTheme)
  const dayBg = new THREE.Color('#2b211a');
  const duskBg = new THREE.Color('#241f30');
  const dayFog = new THREE.Color('#2b211a');
  const duskFog = new THREE.Color('#2a2238');

  scene.background = dayBg.clone();
  scene.fog = new THREE.FogExp2(dayFog.getHex(), 0.024);

  // 1. Dark walnut desk / backdrop surface
  const walnutGeo = new THREE.PlaneGeometry(46, 36);
  walnutGeo.rotateX(-Math.PI / 2);
  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createWalnutTexture(),
    roughness: 0.82,
    metalness: 0.04,
  });
  const walnutDesk = new THREE.Mesh(walnutGeo, walnutMat);
  walnutDesk.position.y = -0.34;
  walnutDesk.receiveShadow = true;
  group.add(walnutDesk);

  // 2. Book cover boards peeking out underneath
  const coverMat = createPaperMaterial('#462f23', {
    washColor: '#2d1c14',
    grainStrength: 0.13,
    roughness: 0.84,
    metalness: 0.05,
  });
  const spineMat = createPaperMaterial('#3a251b', {
    washColor: '#241610',
    grainStrength: 0.12,
    roughness: 0.78,
  });

  const coverHalfGeo = new THREE.BoxGeometry(4.48, 0.1, 5.96);
  const leftCover = new THREE.Mesh(coverHalfGeo, coverMat);
  leftCover.position.set(-2.26, -0.28, 0);
  leftCover.castShadow = true;
  leftCover.receiveShadow = true;
  group.add(leftCover);

  const rightCover = new THREE.Mesh(coverHalfGeo, coverMat);
  rightCover.position.set(2.26, -0.28, 0);
  rightCover.castShadow = true;
  rightCover.receiveShadow = true;
  group.add(rightCover);

  // Leather spine bridge
  const spineGeo = new THREE.CylinderGeometry(0.11, 0.11, 5.98, 16, 1, false, 0, Math.PI);
  spineGeo.rotateX(Math.PI / 2);
  spineGeo.rotateZ(Math.PI);
  const spineMesh = new THREE.Mesh(spineGeo, spineMat);
  spineMesh.position.set(0, -0.24, 0);
  spineMesh.castShadow = true;
  spineMesh.receiveShadow = true;
  group.add(spineMesh);

  // Antique brass corner protectors on the outer book cover corners
  const cornerBrassMat = createBrassMaterial();
  const cornerGeo = new THREE.BoxGeometry(0.28, 0.115, 0.28);
  const coverCornerCoords = [
    [-4.38, -0.278, -2.86],
    [4.38, -0.278, -2.86],
    [-4.38, -0.278, 2.86],
    [4.38, -0.278, 2.86],
  ];
  for (const [cx, cy, cz] of coverCornerCoords) {
    const corner = new THREE.Mesh(cornerGeo, cornerBrassMat);
    corner.position.set(cx, cy, cz);
    corner.castShadow = true;
    corner.receiveShadow = true;
    group.add(corner);
  }

  // 3. Layered stacked page blocks (left & right)
  const pageEdgeTex = createPageEdgeTexture();
  const pageBlockMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pageEdgeTex,
    roughness: 0.9,
    metalness: 0.01,
  });

  const blockGeo = new THREE.BoxGeometry(4.2, 0.21, 5.66);
  const leftBlock = new THREE.Mesh(blockGeo, pageBlockMat);
  leftBlock.position.set(-2.14, -0.125, 0);
  leftBlock.castShadow = true;
  leftBlock.receiveShadow = true;
  group.add(leftBlock);

  const rightBlock = new THREE.Mesh(blockGeo, pageBlockMat);
  rightBlock.position.set(2.14, -0.125, 0);
  rightBlock.castShadow = true;
  rightBlock.receiveShadow = true;
  group.add(rightBlock);

  // Thin stepped page stack sheets for extra tactile edge realism
  const stepMat = createPaperMaterial('#efe4ce', { roughness: 0.92 });
  for (let i = 0; i < 2; i++) {
    const w = 4.24 + i * 0.04;
    const d = 5.72 + i * 0.04;
    const y = -0.16 - i * 0.045;
    const stepGeo = new THREE.BoxGeometry(w, 0.022, d);
    const lStep = new THREE.Mesh(stepGeo, stepMat);
    lStep.position.set(-w * 0.5 - 0.03, y, 0);
    lStep.receiveShadow = true;
    group.add(lStep);

    const rStep = new THREE.Mesh(stepGeo, stepMat);
    rStep.position.set(w * 0.5 + 0.03, y, 0);
    rStep.receiveShadow = true;
    group.add(rStep);
  }

  // Red silk bookmark ribbon peeking out from the bottom spine
  const ribbonShape = new THREE.Shape();
  ribbonShape.moveTo(-0.14, 0);
  ribbonShape.lineTo(0.14, 0);
  ribbonShape.lineTo(0.14, 0.85);
  ribbonShape.lineTo(0, 0.66);
  ribbonShape.lineTo(-0.14, 0.85);
  ribbonShape.closePath();
  const bookmarkGeo = new THREE.ShapeGeometry(ribbonShape);
  bookmarkGeo.rotateX(Math.PI / 2);
  const bookmarkMesh = new THREE.Mesh(bookmarkGeo, createRibbonMaterial('#b33939'));
  bookmarkMesh.position.set(0.05, -0.325, 2.86);
  bookmarkMesh.rotation.y = 0.09;
  bookmarkMesh.receiveShadow = true;
  group.add(bookmarkMesh);

  // 4. Open thick folded cream cardstock spread (x in [-4.2, 4.2], z in [-2.8, 2.8], y ≈ 0)
  const spreadWidth = 8.4;
  const spreadDepth = 5.6;
  const spreadGeo = new THREE.PlaneGeometry(spreadWidth, spreadDepth, 64, 24);
  spreadGeo.rotateX(-Math.PI / 2);

  const posAttr = spreadGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const absX = Math.abs(x);

    // Narrow recessed V-shaped center crease along x = 0
    let y = 0;
    if (absX < 0.18) {
      const t = 1 - absX / 0.18;
      y -= 0.048 * t * t;
    } else {
      // Very subtle organic page curvature (kept <= 0.012 so plates stay firmly grounded)
      const norm = (absX - 0.18) / (spreadWidth * 0.5 - 0.18);
      y += Math.sin(norm * Math.PI) * 0.012;
      // Gentle downward curl at very outer lip
      if (norm > 0.92) {
        const edgeT = (norm - 0.92) / 0.08;
        y -= edgeT * edgeT * 0.018;
      }
    }
    posAttr.setY(i, y);
  }
  spreadGeo.computeVertexNormals();

  const spreadMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createSpreadTexture(),
    roughness: 0.9,
    metalness: 0.01,
  });
  const spreadMesh = new THREE.Mesh(spreadGeo, spreadMat);
  spreadMesh.position.y = 0;
  spreadMesh.receiveShadow = true;
  spreadMesh.castShadow = false;
  group.add(spreadMesh);

  // Decorative antique brass corner brads on the spread
  const bradCoords = [
    [-3.92, 0.004, -2.52],
    [3.92, 0.004, -2.52],
    [-3.92, 0.004, 2.52],
    [3.92, 0.004, 2.52],
  ];
  for (const [bx, by, bz] of bradCoords) {
    const brad = createBrassBrad(0.082);
    brad.position.set(bx, by, bz);
    group.add(brad);
  }

  // 5. Animated turning page leaf hinged at x = 0 for tactile chapter transitions
  const turningPivot = new THREE.Group();
  turningPivot.position.set(0, 0.024, 0);
  turningPivot.visible = false;
  group.add(turningPivot);

  const leafWidth = 4.14;
  const leafDepth = 5.54;
  const leafGeo = new THREE.PlaneGeometry(leafWidth, leafDepth, 24, 4);
  leafGeo.rotateX(-Math.PI / 2);
  leafGeo.translate(leafWidth * 0.5, 0, 0);
  const leafPosAttr = leafGeo.attributes.position;
  const leafMat = createPaperMaterial('#faf2e1', {
    washColor: '#eadbc0',
    grainStrength: 0.07,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });
  leafMat.polygonOffset = true;
  leafMat.polygonOffsetFactor = -1;
  leafMat.polygonOffsetUnits = -1;
  const turningLeaf = new THREE.Mesh(leafGeo, leafMat);
  turningLeaf.castShadow = true;
  turningLeaf.receiveShadow = true;
  turningPivot.add(turningLeaf);

  // 6. Lighting rig
  const sunLight = new THREE.DirectionalLight('#fff3dc', 2.15);
  sunLight.position.set(6.5, 10.5, 6.0);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -5.8;
  sunLight.shadow.camera.right = 5.8;
  sunLight.shadow.camera.top = 4.8;
  sunLight.shadow.camera.bottom = -4.8;
  sunLight.shadow.camera.near = 1.0;
  sunLight.shadow.camera.far = 26.0;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.02;
  sunLight.shadow.radius = 3;
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight('#fff6e8', '#785a40', 0.95);
  scene.add(hemiLight);

  const fillLight = new THREE.DirectionalLight('#ffe8ce', 0.42);
  fillLight.position.set(-6.0, 5.5, 4.2);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight('#ffe3b0', 0.28);
  rimLight.position.set(-4.6, 4.4, -6.8);
  scene.add(rimLight);

  const duskGlowLight = new THREE.PointLight('#e5ae52', 0, 14, 1.8);
  duskGlowLight.position.set(0, 2.3, -4.4);
  scene.add(duskGlowLight);

  // 7. Subtle twilight starfield for Golden-Hour Dusk (Plate V)
  const starCount = 130;
  const starPositions = new Float32Array(starCount * 3);
  const starPhases = new Float32Array(starCount);
  let sSeed = 51927;
  const sRand = () => {
    sSeed = (sSeed * 16807) % 2147483647;
    return (sSeed - 1) / 2147483646;
  };
  for (let i = 0; i < starCount; i++) {
    const angle = (sRand() - 0.5) * Math.PI * 1.15;
    const dist = 7.5 + sRand() * 8.5;
    starPositions[i * 3] = Math.sin(angle) * dist * 1.25;
    starPositions[i * 3 + 1] = 1.4 + sRand() * 8.5;
    starPositions[i * 3 + 2] = -Math.cos(angle) * dist - 1.2;
    starPhases[i] = sRand() * Math.PI * 2;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: '#fae6b8',
    map: createStarSpriteTexture(),
    size: 0.24,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const starField = new THREE.Points(starGeo, starMat);
  starField.visible = false;
  scene.add(starField);

  // Theme interpolation targets
  const daySunColor = new THREE.Color('#fff3dc');
  const duskSunColor = new THREE.Color('#9aa4de');
  const dayHemiSky = new THREE.Color('#fff6e8');
  const duskHemiSky = new THREE.Color('#6a5e9e');
  const dayHemiGround = new THREE.Color('#785a40');
  const duskHemiGround = new THREE.Color('#302840');
  const dayFillColor = new THREE.Color('#ffe8ce');
  const duskFillColor = new THREE.Color('#7d6fa8');
  const dayRimColor = new THREE.Color('#ffe3b0');
  const duskRimColor = new THREE.Color('#dfb464');
  const daySpreadTint = new THREE.Color('#ffffff');
  const duskSpreadTint = new THREE.Color('#dcd4e8');
  const dayWalnutTint = new THREE.Color('#ffffff');
  const duskWalnutTint = new THREE.Color('#9e92ba');

  let duskWeight = 0;
  let elapsedTime = 0;

  function updateTheme(isDusk, dt = 0.016) {
    elapsedTime += dt;
    const target = isDusk ? 1 : 0;
    const alpha = 1 - Math.exp(-3.2 * Math.min(dt, 0.1));
    duskWeight += (target - duskWeight) * alpha;

    if (Math.abs(target - duskWeight) < 0.0005) {
      duskWeight = target;
    }

    const w = duskWeight;

    scene.background.lerpColors(dayBg, duskBg, w);
    scene.fog.color.lerpColors(dayFog, duskFog, w);
    scene.fog.density = THREE.MathUtils.lerp(0.024, 0.032, w);

    sunLight.color.lerpColors(daySunColor, duskSunColor, w);
    sunLight.intensity = THREE.MathUtils.lerp(2.15, 1.05, w);

    hemiLight.color.lerpColors(dayHemiSky, duskHemiSky, w);
    hemiLight.groundColor.lerpColors(dayHemiGround, duskHemiGround, w);
    hemiLight.intensity = THREE.MathUtils.lerp(0.95, 0.78, w);

    fillLight.color.lerpColors(dayFillColor, duskFillColor, w);
    fillLight.intensity = THREE.MathUtils.lerp(0.42, 0.45, w);

    rimLight.color.lerpColors(dayRimColor, duskRimColor, w);
    rimLight.intensity = THREE.MathUtils.lerp(0.28, 2.05, w);

    duskGlowLight.intensity = THREE.MathUtils.lerp(0, 1.45, w);

    spreadMat.color.lerpColors(daySpreadTint, duskSpreadTint, w);
    leafMat.color.lerpColors(daySpreadTint, duskSpreadTint, w);
    walnutMat.color.lerpColors(dayWalnutTint, duskWalnutTint, w);

    // Subtle twinkling stars
    if (w > 0.01) {
      starField.visible = true;
      const twinkle = 0.85 + 0.15 * Math.sin(elapsedTime * 2.1);
      starMat.opacity = w * 0.88 * twinkle;
      starField.rotation.y = Math.sin(elapsedTime * 0.06) * 0.03;
    } else {
      starField.visible = false;
      starMat.opacity = 0;
    }
  }

  /**
   * Drives a gentle physical cardstock page-turn leaf across the center crease.
   * t in [0, 1], direction = 1 (forward, right-to-left) or -1 (reverse, left-to-right).
   */
  function setPageFoldProgress(t, direction = 1) {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    if (clamped <= 0.002 || clamped >= 0.998) {
      turningPivot.visible = false;
      return;
    }

    const dir = direction < 0 ? -1 : 1;
    turningPivot.visible = true;

    // Smooth ease-in-out sweep:
    // Forward (dir = +1): right page (0) -> left page (PI)
    // Reverse (dir = -1): left page (PI) -> right page (0)
    const eased =
      clamped < 0.5
        ? 2 * clamped * clamped
        : 1 - Math.pow(-2 * clamped + 2, 2) / 2;
    const angle = dir === 1 ? eased * Math.PI : (1 - eased) * Math.PI;
    turningPivot.rotation.z = angle;

    // Slight vertical lift during sweep prevents any z-fighting with the spread
    const sinAngle = Math.sin(angle);
    turningPivot.position.y = 0.024 + sinAngle * 0.036;

    // Natural trailing cardstock flex: outer edge lags behind the direction of motion
    // Local +y leads increasing angle (+dir), so -dir trails smoothly without dipping below y = 0
    const bowAmp = sinAngle * 0.44;
    for (let i = 0; i < leafPosAttr.count; i++) {
      const u = THREE.MathUtils.clamp(leafPosAttr.getX(i) / leafWidth, 0, 1);
      const trail = -dir * bowAmp * Math.pow(u, 1.75);
      leafPosAttr.setY(i, trail);
    }
    leafPosAttr.needsUpdate = true;
    leafGeo.computeVertexNormals();
  }

  return {
    group,
    updateTheme,
    setPageFoldProgress,
  };
}

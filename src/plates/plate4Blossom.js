import * as THREE from 'three';
import {
  createPaperMaterial,
  createBrassMaterial,
  createRibbonMaterial,
  createPaperCutout,
  createBrassBrad,
} from '../textures.js';

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function makeMeadowRidgeShape(width, height, peaks) {
  const shape = new THREE.Shape();
  const half = width / 2;
  shape.moveTo(-half, 0);
  shape.lineTo(-half, height * 0.35);

  const count = peaks.length;
  for (let i = 0; i < count; i++) {
    const prevX = i === 0 ? -half : peaks[i - 1][0];
    const prevY = i === 0 ? height * 0.35 : peaks[i - 1][1];
    const [px, py] = peaks[i];
    const midX = (prevX + px) * 0.5;
    shape.quadraticCurveTo(midX, Math.max(prevY, py) + 0.08, px, py);
  }

  shape.lineTo(half, 0);
  shape.closePath();
  return shape;
}

function makeSerratedLeafShape(length = 1.05, width = 0.32) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  const notches = 4;
  for (let i = 0; i < notches; i++) {
    const t0 = i / notches;
    const t1 = (i + 0.65) / notches;
    const t2 = (i + 1) / notches;
    const wOut = width * Math.sin(t1 * Math.PI * 0.88 + 0.15);
    const wIn = width * 0.42 * Math.sin(t2 * Math.PI * 0.85 + 0.1);
    shape.lineTo(wOut, length * t1);
    shape.lineTo(wIn, length * t2);
  }
  shape.lineTo(0, length * 1.08);
  for (let i = notches - 1; i >= 0; i--) {
    const t1 = (i + 0.65) / notches;
    const t2 = (i + 1) / notches;
    const wOut = width * Math.sin(t1 * Math.PI * 0.88 + 0.15);
    const wIn = width * 0.42 * Math.sin(t2 * Math.PI * 0.85 + 0.1);
    shape.lineTo(-wIn, length * t2);
    shape.lineTo(-wOut, length * t1);
  }
  shape.closePath();
  return shape;
}

function makeNotchedPetalShape(length = 0.52, width = 0.115) {
  const shape = new THREE.Shape();
  shape.moveTo(-width * 0.32, 0);
  shape.lineTo(-width * 0.52, length * 0.84);
  shape.lineTo(-width * 0.25, length);
  shape.lineTo(0, length * 0.88);
  shape.lineTo(width * 0.25, length);
  shape.lineTo(width * 0.52, length * 0.84);
  shape.lineTo(width * 0.32, 0);
  shape.closePath();
  return shape;
}

function makeStarSparkleShape(outerR = 0.065, innerR = 0.022) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function buildFlatRibbonGeometry(curve, segments = 48, halfWidth = 0.095, thickness = 0.016) {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const tangent = frames.tangents[i];
    // Keep ribbon facing mostly upward/forward toward the viewer
    const side = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 0, 1));
    if (side.lengthSq() < 0.001) {
      side.set(0, 1, 0);
    } else {
      side.normalize();
    }
    const normal = new THREE.Vector3().crossVectors(side, tangent).normalize();

    const pTL = p.clone().addScaledVector(side, -halfWidth).addScaledVector(normal, thickness * 0.5);
    const pTR = p.clone().addScaledVector(side, halfWidth).addScaledVector(normal, thickness * 0.5);
    const pBL = p.clone().addScaledVector(side, -halfWidth).addScaledVector(normal, -thickness * 0.5);
    const pBR = p.clone().addScaledVector(side, halfWidth).addScaledVector(normal, -thickness * 0.5);

    positions.push(
      pTL.x, pTL.y, pTL.z,
      pTR.x, pTR.y, pTR.z,
      pBR.x, pBR.y, pBR.z,
      pBL.x, pBL.y, pBL.z
    );
    uvs.push(
      t, 0,
      t, 1,
      t, 1,
      t, 0
    );

    if (i < segments) {
      const base = i * 4;
      const next = (i + 1) * 4;
      // Top face
      indices.push(base, base + 1, next + 1, base, next + 1, next);
      // Right edge
      indices.push(base + 1, base + 2, next + 2, base + 1, next + 2, next + 1);
      // Bottom face
      indices.push(base + 2, base + 3, next + 3, base + 2, next + 3, next + 2);
      // Left edge
      indices.push(base + 3, base, next, base + 3, next, next + 3);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function createFoldTab(width, depth, material) {
  const geo = new THREE.BoxGeometry(width, 0.024, depth);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.y = 0.012;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createPlate4Blossom() {
  const group = new THREE.Group();
  group.name = 'Plate4_GoldenBlossom';

  const interactiveObjects = [];

  // Shared materials
  const matMeadowBack = createPaperMaterial('#557558', { roughness: 0.88 });
  const matMeadowMid = createPaperMaterial('#6f9468', { roughness: 0.86 });
  const matMeadowFront = createPaperMaterial('#8cae75', { roughness: 0.85 });
  const matRidgeTrack = createPaperMaterial('#9cb880', { roughness: 0.84 });
  const matFoldTab = createPaperMaterial('#f3ead6', { roughness: 0.9 });

  const matStem = createPaperMaterial('#567d46', { roughness: 0.82 });
  const matLeaf = createPaperMaterial('#5c8549', { roughness: 0.84 });
  const matLeafDark = createPaperMaterial('#46693a', { roughness: 0.86 });
  const matSepal = createPaperMaterial('#4d7340', { roughness: 0.84 });

  const matPetalOuter = createPaperMaterial('#f4c430', {
    roughness: 0.78,
    emissive: '#e09a10',
    emissiveIntensity: 0.0,
  });
  const matPetalMid = createPaperMaterial('#f9d65c', {
    roughness: 0.75,
    emissive: '#f2b824',
    emissiveIntensity: 0.0,
  });
  const matPetalInner = createPaperMaterial('#e8a720', {
    roughness: 0.74,
    emissive: '#f5b82e',
    emissiveIntensity: 0.0,
  });
  const matCenterButton = createPaperMaterial('#d98d1a', { roughness: 0.78 });

  const matSeedWhite = createPaperMaterial('#fbf5e8', {
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const matSeedCore = createPaperMaterial('#e8dec8', { roughness: 0.88 });

  const matRibbon = createRibbonMaterial('#b33939');
  const matBrassInteractive = createBrassMaterial();
  const matBrassAccent = createBrassMaterial();

  const matBeeYellow = createPaperMaterial('#f0bc38', { roughness: 0.75 });
  const matBeeDark = createPaperMaterial('#2e241b', { roughness: 0.82 });
  const matBeeWing = createPaperMaterial('#fcf8ef', {
    roughness: 0.45,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });

  const matSparkle = createPaperMaterial('#fde68a', {
    roughness: 0.35,
    metalness: 0.25,
    emissive: '#f5b82e',
    emissiveIntensity: 0.65,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });

  // =========================================================================
  // 1. LAYERED PAPER MEADOW BASE & FOLD TABS
  // =========================================================================
  const meadowGroup = new THREE.Group();
  group.add(meadowGroup);

  const backRidgeShape = makeMeadowRidgeShape(6.8, 1.35, [
    [-2.4, 0.92],
    [-1.1, 1.25],
    [0.3, 0.88],
    [1.8, 1.18],
    [3.4, 0.55],
  ]);
  const backRidge = createPaperCutout(backRidgeShape, 0.045, matMeadowBack, true);
  backRidge.position.set(0, 0.01, -1.42);
  meadowGroup.add(backRidge);

  const midRidgeShape = makeMeadowRidgeShape(6.6, 0.95, [
    [-2.5, 0.65],
    [-0.9, 0.86],
    [0.8, 0.68],
    [2.3, 0.92],
    [3.3, 0.38],
  ]);
  const midRidge = createPaperCutout(midRidgeShape, 0.045, matMeadowMid, true);
  midRidge.position.set(0, 0.01, -0.58);
  meadowGroup.add(midRidge);

  const frontRidgeShape = makeMeadowRidgeShape(6.2, 0.55, [
    [-2.2, 0.42],
    [-0.7, 0.34],
    [0.9, 0.48],
    [2.4, 0.38],
    [3.1, 0.18],
  ]);
  const frontRidge = createPaperCutout(frontRidgeShape, 0.04, matMeadowFront, true);
  frontRidge.position.set(0, 0.01, 1.18);
  meadowGroup.add(frontRidge);

  // Fold tabs flat on the open book page + corner brass brads
  const tabPositions = [
    [-2.5, -1.3],
    [2.5, -1.3],
    [-1.8, 1.28],
    [1.9, 1.28],
    [-0.85, 0.18],
  ];
  for (const [tx, tz] of tabPositions) {
    const tab = createFoldTab(0.42, 0.24, matFoldTab);
    tab.position.set(tx, 0.012, tz);
    meadowGroup.add(tab);
  }
  for (const [bx, bz] of [[-1.8, 1.28], [1.9, 1.28]]) {
    const brad = createBrassBrad(0.055);
    brad.position.set(bx, 0.03, bz);
    meadowGroup.add(brad);
  }

  // Small decorative grass tufts on left and right
  const grassShape = new THREE.Shape();
  grassShape.moveTo(-0.18, 0);
  grassShape.lineTo(-0.26, 0.34);
  grassShape.lineTo(-0.08, 0.16);
  grassShape.lineTo(0, 0.44);
  grassShape.lineTo(0.09, 0.16);
  grassShape.lineTo(0.25, 0.32);
  grassShape.lineTo(0.18, 0);
  grassShape.closePath();

  const tuftCoords = [
    [-2.55, 0.35, 0.85, -0.15],
    [-1.95, -0.12, 1.0, 0.1],
    [2.65, -0.25, 0.9, -0.1],
    [0.15, -0.35, 0.8, 0.08],
  ];
  for (const [gx, gz, gs, gr] of tuftCoords) {
    const tuft = createPaperCutout(grassShape, 0.03, matLeafDark, true);
    tuft.position.set(gx, 0.01, gz);
    tuft.scale.setScalar(gs);
    tuft.rotation.y = gr;
    meadowGroup.add(tuft);
  }

  // =========================================================================
  // 2. GOLDEN DANDELION FLOWER (left-center)
  // =========================================================================
  const flowerRoot = new THREE.Group();
  flowerRoot.position.set(-0.85, 0.02, -0.05);
  group.add(flowerRoot);

  // Rosette of serrated paper dandelion leaves
  const leafConfigs = [
    { angleY: -2.4, tiltX: 0.72, scale: 1.05, mat: matLeaf },
    { angleY: -1.25, tiltX: 0.62, scale: 0.95, mat: matLeafDark },
    { angleY: 0.25, tiltX: 0.78, scale: 1.0, mat: matLeaf },
    { angleY: 1.55, tiltX: 0.66, scale: 0.92, mat: matLeafDark },
    { angleY: 2.55, tiltX: 0.74, scale: 0.88, mat: matLeaf },
  ];
  const leafShape = makeSerratedLeafShape(1.12, 0.3);
  for (const cfg of leafConfigs) {
    const leafPivot = new THREE.Group();
    leafPivot.rotation.y = cfg.angleY;
    const leafMesh = createPaperCutout(leafShape, 0.032, cfg.mat, true);
    leafMesh.rotation.x = cfg.tiltX;
    leafMesh.scale.setScalar(cfg.scale);
    leafPivot.add(leafMesh);
    flowerRoot.add(leafPivot);
  }

  // Base collar brad
  const baseCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.21, 0.11, 12),
    matSepal
  );
  baseCollar.position.y = 0.055;
  baseCollar.castShadow = true;
  baseCollar.receiveShadow = true;
  flowerRoot.add(baseCollar);

  // Swaying stem & head group
  const stemSwayGroup = new THREE.Group();
  flowerRoot.add(stemSwayGroup);

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.04, 0),
    new THREE.Vector3(-0.08, 0.75, 0.04),
    new THREE.Vector3(0.05, 1.48, 0.08),
    new THREE.Vector3(0.14, 2.08, 0.14),
  ]);
  const stemGeo = new THREE.TubeGeometry(stemCurve, 24, 0.072, 10, false);
  const stemMesh = new THREE.Mesh(stemGeo, matStem);
  stemMesh.castShadow = true;
  stemMesh.receiveShadow = true;
  stemSwayGroup.add(stemMesh);

  // Blossom head positioned at top of stem, facing softly toward viewer & bee
  const blossomHead = new THREE.Group();
  blossomHead.position.set(0.14, 2.1, 0.15);
  blossomHead.rotation.set(0.46, 0.24, -0.08);
  stemSwayGroup.add(blossomHead);

  // Green calyx / sepals beneath petals
  const sepalShape = new THREE.Shape();
  sepalShape.moveTo(-0.07, 0);
  sepalShape.lineTo(0, 0.36);
  sepalShape.lineTo(0.07, 0);
  sepalShape.closePath();

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const sPivot = new THREE.Group();
    sPivot.rotation.z = a;
    const sepal = createPaperCutout(sepalShape, 0.025, matSepal, false);
    sepal.position.y = 0.12;
    sepal.rotation.x = -0.58;
    sPivot.add(sepal);
    blossomHead.add(sPivot);
  }

  // Concentric rings of notched cardstock dandelion petals
  const petalRings = [];
  const ringSpecs = [
    { count: 18, length: 0.62, width: 0.125, zOffset: 0.0, tilt: 0.22, mat: matPetalOuter },
    { count: 16, length: 0.52, width: 0.115, zOffset: 0.055, tilt: 0.42, mat: matPetalMid },
    { count: 14, length: 0.41, width: 0.105, zOffset: 0.105, tilt: 0.62, mat: matPetalOuter },
    { count: 10, length: 0.29, width: 0.095, zOffset: 0.145, tilt: 0.82, mat: matPetalInner },
  ];

  for (let r = 0; r < ringSpecs.length; r++) {
    const spec = ringSpecs[r];
    const ringGroup = new THREE.Group();
    ringGroup.position.z = spec.zOffset;
    const pShape = makeNotchedPetalShape(spec.length, spec.width);
    const ringPetals = [];

    for (let i = 0; i < spec.count; i++) {
      const angle = (i / spec.count) * Math.PI * 2 + r * 0.21;
      const pHolder = new THREE.Group();
      pHolder.rotation.z = angle;

      const petal = createPaperCutout(pShape, 0.022, spec.mat, true);
      petal.position.y = 0.1;
      petal.rotation.x = spec.tilt;
      pHolder.add(petal);
      ringGroup.add(pHolder);
      ringPetals.push({ mesh: petal, baseTilt: spec.tilt, phase: i * 0.45 + r });
    }

    blossomHead.add(ringGroup);
    petalRings.push({ group: ringGroup, petals: ringPetals });
  }

  // Golden center receptacle button
  const centerButton = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6),
    matCenterButton
  );
  centerButton.rotation.x = Math.PI * 0.5;
  centerButton.position.z = 0.12;
  centerButton.castShadow = true;
  centerButton.receiveShadow = true;
  blossomHead.add(centerButton);

  // =========================================================================
  // 3. EMERGING FLUFFY WHITE SEED HEAD (blooms from center after pollination)
  // =========================================================================
  const emergingSeedHead = new THREE.Group();
  emergingSeedHead.position.set(0, 0, 0.21);
  emergingSeedHead.scale.setScalar(0.001);
  emergingSeedHead.visible = false;
  blossomHead.add(emergingSeedHead);

  const puffCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 14, 12),
    matSeedCore
  );
  puffCore.castShadow = true;
  puffCore.receiveShadow = true;
  emergingSeedHead.add(puffCore);

  // 22 delicate miniature white paper parachute tufts in a hemisphere/sphere
  const tuftStalkGeo = new THREE.CylinderGeometry(0.006, 0.008, 0.22, 5);
  const tuftCapGeo = new THREE.ConeGeometry(0.075, 0.045, 7, 1, true);
  const tuftCount = 22;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < tuftCount; i++) {
    const yNorm = 1 - (i / (tuftCount - 1)) * 1.45; // mostly upper/front dome
    const radiusAtY = Math.sqrt(Math.max(0.001, 1 - yNorm * yNorm));
    const theta = goldenAngle * i;
    const dir = new THREE.Vector3(
      Math.cos(theta) * radiusAtY,
      Math.sin(theta) * radiusAtY,
      yNorm
    ).normalize();

    const tuft = new THREE.Group();
    const stalk = new THREE.Mesh(tuftStalkGeo, matSeedWhite);
    stalk.position.y = 0.16;
    stalk.castShadow = true;
    tuft.add(stalk);

    const umbrella = new THREE.Mesh(tuftCapGeo, matSeedWhite);
    umbrella.position.y = 0.27;
    umbrella.rotation.x = Math.PI; // open cup outward
    umbrella.castShadow = true;
    tuft.add(umbrella);

    tuft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    emergingSeedHead.add(tuft);
  }

  // =========================================================================
  // 4. CURVING RED SILK RIBBON TRACK & MEADOW GUIDE RIDGE (right side)
  // =========================================================================
  const trackGroup = new THREE.Group();
  group.add(trackGroup);

  // Paper meadow ridge supporting the ribbon track
  const trackRidgeShape = new THREE.Shape();
  trackRidgeShape.moveTo(0.0, 0);
  trackRidgeShape.quadraticCurveTo(0.65, 1.38, 1.55, 1.02);
  trackRidgeShape.quadraticCurveTo(2.35, 0.68, 2.95, 0.52);
  trackRidgeShape.lineTo(3.05, 0);
  trackRidgeShape.closePath();

  const trackRidge = createPaperCutout(trackRidgeShape, 0.055, matRidgeTrack, true);
  trackRidge.position.set(-0.08, 0.01, 0.52);
  trackRidge.rotation.y = -0.14;
  trackGroup.add(trackRidge);

  // Curving red silk ribbon path running along the ridge toward the dandelion
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.85, 0.56, 0.94),
    new THREE.Vector3(2.22, 0.84, 0.86),
    new THREE.Vector3(1.42, 1.18, 0.74),
    new THREE.Vector3(0.62, 1.52, 0.62),
    new THREE.Vector3(0.02, 1.72, 0.52),
  ]);

  const ribbonGeo = buildFlatRibbonGeometry(ribbonCurve, 44, 0.09, 0.018);
  const ribbonMesh = new THREE.Mesh(ribbonGeo, matRibbon);
  ribbonMesh.castShadow = true;
  ribbonMesh.receiveShadow = true;
  ribbonMesh.name = 'RedSilkRibbon';
  trackGroup.add(ribbonMesh);
  interactiveObjects.push(ribbonMesh);

  // Pin the red silk ribbon with gleaming antique brass brads
  const bradTs = [0.06, 0.3, 0.56, 0.8, 0.96];
  for (const bt of bradTs) {
    const pt = ribbonCurve.getPointAt(bt);
    const brad = createBrassBrad(0.062);
    brad.position.set(pt.x, pt.y, pt.z + 0.02);
    brad.rotation.x = Math.PI * 0.5;
    trackGroup.add(brad);
  }

  // Little ribbon tail bow at the right start end
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.lineTo(0.28, -0.14);
  tailShape.lineTo(0.18, -0.22);
  tailShape.lineTo(0.24, -0.34);
  tailShape.lineTo(-0.02, -0.1);
  tailShape.closePath();
  const ribbonTail = createPaperCutout(tailShape, 0.018, matRibbon, false);
  ribbonTail.position.set(2.84, 0.56, 0.94);
  trackGroup.add(ribbonTail);

  // =========================================================================
  // 5. BRASS SLIDER TAB & FOLDED PAPER HONEYBEE
  // =========================================================================
  const sliderGroup = new THREE.Group();
  group.add(sliderGroup);

  // Gleaming scalloped brass slider tab with circular finger-ring
  const tabOuter = new THREE.Shape();
  tabOuter.absarc(0, 0, 0.22, 0, Math.PI * 2, false);
  const tabHole = new THREE.Path();
  tabHole.absarc(0, 0, 0.11, 0, Math.PI * 2, true);
  tabOuter.holes.push(tabHole);

  const brassSliderRing = createPaperCutout(tabOuter, 0.036, matBrassInteractive, true);
  brassSliderRing.position.set(0, -0.16, 0.03);
  brassSliderRing.name = 'BrassBeeSliderRing';
  sliderGroup.add(brassSliderRing);

  // Brass clasp collar riding on the ribbon
  const brassClasp = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.24, 0.09),
    matBrassInteractive
  );
  brassClasp.position.set(0, 0, 0.01);
  brassClasp.castShadow = true;
  brassClasp.receiveShadow = true;
  sliderGroup.add(brassClasp);

  const sliderCenterBrad = createBrassBrad(0.075);
  sliderCenterBrad.position.set(0, 0, 0.06);
  sliderCenterBrad.rotation.x = Math.PI * 0.5;
  sliderGroup.add(sliderCenterBrad);

  // Thin curved brass wire stalk holding the paper honeybee above the slider
  const beeWire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8),
    matBrassAccent
  );
  beeWire.position.set(0, 0.21, 0.02);
  beeWire.castShadow = true;
  sliderGroup.add(beeWire);

  // Generous invisible click target around slider & bee
  const sliderHitbox = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 10, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  sliderHitbox.position.set(0, 0.12, 0.06);
  sliderHitbox.name = 'BrassBeeSliderHitbox';
  sliderGroup.add(sliderHitbox);

  interactiveObjects.push(brassSliderRing, brassClasp, sliderCenterBrad, sliderHitbox);

  // Cute Folded Paper Honeybee (can detach smoothly along its flight arc onto the blossom)
  const beeGroup = new THREE.Group();
  group.add(beeGroup);

  const beeBodyGroup = new THREE.Group();
  beeGroup.add(beeBodyGroup);

  // Layered striped cardstock bee body (cylindrical/ellipsoid slices)
  const sliceSpecs = [
    { x: -0.14, r: 0.065, len: 0.055, mat: matBeeDark },
    { x: -0.085, r: 0.105, len: 0.06, mat: matBeeYellow },
    { x: -0.025, r: 0.122, len: 0.055, mat: matBeeDark },
    { x: 0.035, r: 0.118, len: 0.06, mat: matBeeYellow },
    { x: 0.095, r: 0.095, len: 0.055, mat: matBeeDark },
  ];
  for (const s of sliceSpecs) {
    const slice = new THREE.Mesh(
      new THREE.CylinderGeometry(s.r, s.r, s.len, 14),
      s.mat
    );
    slice.rotation.z = Math.PI * 0.5;
    slice.position.x = s.x;
    slice.castShadow = true;
    slice.receiveShadow = true;
    beeBodyGroup.add(slice);
  }

  // Cute bee head (facing -x toward the blossom)
  const beeHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.082, 12, 10),
    matBeeDark
  );
  beeHead.position.set(-0.19, 0.015, 0);
  beeHead.castShadow = true;
  beeBodyGroup.add(beeHead);

  // Tiny cream paper eyes
  const eyeGeo = new THREE.SphereGeometry(0.02, 8, 8);
  const leftEye = new THREE.Mesh(eyeGeo, matSeedWhite);
  leftEye.position.set(-0.245, 0.04, 0.042);
  beeBodyGroup.add(leftEye);
  const rightEye = new THREE.Mesh(eyeGeo, matSeedWhite);
  rightEye.position.set(-0.245, 0.04, -0.042);
  beeBodyGroup.add(rightEye);

  // Tiny brass antennae
  const antGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.1, 6);
  const antL = new THREE.Mesh(antGeo, matBrassAccent);
  antL.position.set(-0.24, 0.1, 0.032);
  antL.rotation.set(0.3, 0, 0.45);
  beeBodyGroup.add(antL);
  const antR = new THREE.Mesh(antGeo, matBrassAccent);
  antR.position.set(-0.24, 0.1, -0.032);
  antR.rotation.set(-0.3, 0, 0.45);
  beeBodyGroup.add(antR);

  // Translucent folded paper wings
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.bezierCurveTo(0.08, 0.16, 0.18, 0.28, 0.04, 0.32);
  wingShape.bezierCurveTo(-0.08, 0.34, -0.1, 0.14, 0, 0);

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.008,
    bevelEnabled: false,
  });

  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(-0.02, 0.11, 0.04);
  const leftWing = new THREE.Mesh(wingGeo, matBeeWing);
  leftWing.rotation.x = 0.35;
  leftWing.castShadow = true;
  leftWingPivot.add(leftWing);
  beeBodyGroup.add(leftWingPivot);

  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(-0.02, 0.11, -0.04);
  const rightWing = new THREE.Mesh(wingGeo, matBeeWing);
  rightWing.rotation.x = -0.35;
  rightWing.castShadow = true;
  rightWingPivot.add(rightWing);
  beeBodyGroup.add(rightWingPivot);

  interactiveObjects.push(beeGroup);

  // Flight path from resting slider to the golden blossom center
  const beeFlightCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.42, 1.15, 0.90),
    new THREE.Vector3(1.62, 1.88, 0.80),
    new THREE.Vector3(0.55, 2.48, 0.66),
    new THREE.Vector3(-0.46, 2.28, 0.56),
  ]);

  // =========================================================================
  // 6. GOLDEN POLLEN SPARKLES
  // =========================================================================
  const sparkleGroup = new THREE.Group();
  sparkleGroup.position.set(-0.71, 2.12, 0.25);
  group.add(sparkleGroup);

  const sparkleShape = makeStarSparkleShape(0.055, 0.018);
  const sparkleGeo = new THREE.ShapeGeometry(sparkleShape);
  const sparkles = [];

  for (let i = 0; i < 26; i++) {
    const mat = matSparkle.clone();
    const mesh = new THREE.Mesh(sparkleGeo, mat);
    mesh.visible = false;
    sparkleGroup.add(mesh);

    const angle = (i / 26) * Math.PI * 2 + (i % 3) * 0.4;
    const radius = 0.22 + (i % 5) * 0.14;
    sparkles.push({
      mesh,
      mat,
      angle,
      radius,
      speed: 0.45 + (i % 4) * 0.14,
      phase: (i / 26) * Math.PI * 2,
      maxHeight: 0.95 + (i % 4) * 0.28,
      scaleBase: 0.65 + (i % 3) * 0.32,
    });
  }

  // =========================================================================
  // ANIMATION STATE & CONTRACT METHODS
  // =========================================================================
  let triggered = false;
  let triggerTime = 0;
  let replayPulse = 0;
  let hoverTarget = 0;
  let hoverAmount = 0;

  function placeSliderAndBeeAtRest() {
    const p = ribbonCurve.getPointAt(0.14);
    sliderGroup.position.copy(p);
    beeGroup.position.set(p.x, p.y + 0.42, p.z + 0.02);
    beeGroup.rotation.set(0, 0.12, 0.06);
  }
  placeSliderAndBeeAtRest();

  function isTriggered() {
    return triggered;
  }

  function trigger() {
    if (!triggered) {
      triggered = true;
      triggerTime = 0;
      replayPulse = 1.0;
      return true;
    }
    // Gentle joyful replay pulse if clicked again
    replayPulse = 1.0;
    return false;
  }

  function setHover(isHovered) {
    hoverTarget = isHovered ? 1 : 0;
  }

  function reset() {
    triggered = false;
    triggerTime = 0;
    replayPulse = 0;
    hoverTarget = 0;
    hoverAmount = 0;

    placeSliderAndBeeAtRest();
    sliderGroup.scale.setScalar(1);
    matBrassInteractive.emissive.set('#3a2608');
    matBrassInteractive.emissiveIntensity = 0.15;

    emergingSeedHead.scale.setScalar(0.001);
    emergingSeedHead.visible = false;

    matPetalOuter.emissiveIntensity = 0;
    matPetalMid.emissiveIntensity = 0;
    matPetalInner.emissiveIntensity = 0;

    for (const ring of petalRings) {
      for (const p of ring.petals) {
        p.mesh.rotation.x = p.baseTilt;
      }
    }

    for (const sp of sparkles) {
      sp.mesh.visible = false;
      sp.mat.opacity = 0;
    }
  }

  function update(dt, elapsed) {
    const safeDt = Math.min(dt, 0.05);

    // Smooth hover highlight on brass interactive parts
    hoverAmount += (hoverTarget - hoverAmount) * Math.min(1, safeDt * 10);
    const hoverScale = 1 + hoverAmount * 0.09;
    sliderGroup.scale.setScalar(hoverScale);
    matBrassInteractive.emissive.set('#d9a648');
    matBrassInteractive.emissiveIntensity = 0.15 + hoverAmount * 0.45;

    // Gentle ambient meadow breeze on dandelion stem
    stemSwayGroup.rotation.z = Math.sin(elapsed * 1.15) * 0.028;
    stemSwayGroup.rotation.x = Math.cos(elapsed * 0.85) * 0.018;

    // Decay replay pulse
    if (replayPulse > 0) {
      replayPulse = Math.max(0, replayPulse - safeDt * 0.75);
    }

    if (!triggered) {
      // Idle gentle wing tremor and subtle hover breathing on resting bee
      const p = ribbonCurve.getPointAt(0.14);
      sliderGroup.position.copy(p);
      beeGroup.position.set(
        p.x,
        p.y + 0.42 + Math.sin(elapsed * 3.2) * 0.022,
        p.z + 0.02
      );
      beeGroup.rotation.set(0, 0.12 + Math.sin(elapsed * 1.6) * 0.06, 0.06);

      const idleWing = Math.sin(elapsed * 16) * 0.14;
      leftWingPivot.rotation.z = 0.22 + idleWing;
      rightWingPivot.rotation.z = -0.22 - idleWing;
      return;
    }

    triggerTime += safeDt;

    // Phase 1 (0 -> 2.1s): Brass slider glides along red silk ribbon; bee arcs onto blossom
    const glideProgress = clamp01(triggerTime / 2.1);
    const easedGlide = easeInOutCubic(glideProgress);

    const sliderT = 0.14 + easedGlide * 0.80; // slides from 0.14 -> 0.94 along ribbon
    const sliderPos = ribbonCurve.getPointAt(sliderT);
    sliderGroup.position.copy(sliderPos);

    if (glideProgress < 1) {
      const beePos = beeFlightCurve.getPointAt(easedGlide);
      const nextPos = beeFlightCurve.getPointAt(Math.min(1, easedGlide + 0.03));
      beeGroup.position.copy(beePos);
      beeGroup.position.y += Math.sin(easedGlide * Math.PI * 3) * 0.04;

      // Orient bee smoothly along flight arc
      const dir = nextPos.clone().sub(beePos).normalize();
      beeGroup.rotation.y = Math.atan2(-dir.z, -dir.x) * 0.4;
      beeGroup.rotation.z = Math.sin(easedGlide * Math.PI) * 0.18;
    } else {
      // Settled happily hovering/pollinating at the blossom center (with joyful loop on replayPulse)
      const hoverTime = triggerTime - 2.1;
      const basePos = beeFlightCurve.getPointAt(1);
      const pulseOrbit = replayPulse * 0.14;
      beeGroup.position.set(
        basePos.x + Math.cos(hoverTime * 2.2) * (0.05 + pulseOrbit),
        basePos.y + Math.sin(hoverTime * 3.4) * 0.045 + pulseOrbit * 0.5,
        basePos.z + Math.sin(hoverTime * 2.2) * (0.04 + pulseOrbit)
      );
      beeGroup.rotation.set(
        Math.sin(hoverTime * 2.5) * 0.06,
        0.22 + Math.sin(hoverTime * 1.4) * 0.18,
        Math.cos(hoverTime * 2.2) * 0.08
      );
    }

    // Energetic wing flutter while flying and hovering
    const wingSpeed = glideProgress < 1 ? 42 : 28 + replayPulse * 16;
    const wingAmp = glideProgress < 1 ? 0.55 : 0.34 + replayPulse * 0.2;
    const flutter = Math.sin(elapsed * wingSpeed) * wingAmp;
    leftWingPivot.rotation.z = 0.3 + flutter;
    rightWingPivot.rotation.z = -0.3 - flutter;

    // Phase 2 (starts at 1.65s): Golden petals shimmer & gently open outward; white seed head blooms
    const bloomT = clamp01((triggerTime - 1.65) / 2.2);
    const easedBloom = easeOutCubic(bloomT);

    // Soft golden shimmer on petals
    const shimmerWave = (0.5 + 0.5 * Math.sin(elapsed * 3.2)) * (0.28 + replayPulse * 0.22) * easedBloom;
    matPetalOuter.emissiveIntensity = shimmerWave * 0.8;
    matPetalMid.emissiveIntensity = shimmerWave * 1.1;
    matPetalInner.emissiveIntensity = shimmerWave * 0.9;

    // Petals gently fold slightly outward to cradle the emerging white seed head
    for (let r = 0; r < petalRings.length; r++) {
      const ring = petalRings[r];
      const openFactor = (0.18 + r * 0.06) * easedBloom;
      for (const p of ring.petals) {
        const wave = Math.sin(elapsed * 2.6 + p.phase) * 0.035 * easedBloom;
        p.mesh.rotation.x = p.baseTilt - openFactor + wave;
      }
    }

    // Emerging fluffy white seed head blooms from center
    if (bloomT > 0.01) {
      emergingSeedHead.visible = true;
      const puffScale = easeOutBack(bloomT) * (1 + Math.sin(elapsed * 2.4) * 0.025 + replayPulse * 0.07);
      emergingSeedHead.scale.setScalar(Math.max(0.001, puffScale));
      emergingSeedHead.rotation.z = elapsed * 0.14;
    }

    // Phase 3 (starts at 1.5s): Golden pollen sparkles rise and twinkle around the blossom
    const sparkleAlpha = clamp01((triggerTime - 1.5) / 0.8);
    if (sparkleAlpha > 0.01) {
      for (const sp of sparkles) {
        sp.mesh.visible = true;
        const cycle = ((triggerTime - 1.5) * sp.speed + sp.phase / (Math.PI * 2)) % 1;
        const y = -0.15 + cycle * sp.maxHeight;
        const r = sp.radius * (0.75 + cycle * 0.55) + replayPulse * 0.12;
        const a = sp.angle + cycle * 1.3;

        sp.mesh.position.set(
          Math.cos(a) * r,
          y,
          Math.sin(a) * r * 0.65
        );
        sp.mesh.rotation.z = elapsed * 1.8 + sp.phase;
        sp.mesh.rotation.y = Math.sin(elapsed * 2.4 + sp.phase) * 0.6;

        const fadeInOut = Math.sin(cycle * Math.PI);
        const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 7.5 + sp.phase * 3);
        sp.mat.opacity = clamp01(fadeInOut * twinkle * sparkleAlpha * (0.9 + replayPulse * 0.3));
        sp.mesh.scale.setScalar(sp.scaleBase * (0.6 + fadeInOut * 0.55));
      }
    }
  }

  return {
    group,
    interactiveObjects,
    isTriggered,
    trigger,
    setHover,
    update,
    reset,
  };
}

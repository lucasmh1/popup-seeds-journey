import * as THREE from 'three';
import {
  createPaperMaterial,
  createBrassMaterial,
  createPaperCutout,
  createBrassBrad,
} from '../textures.js';

function enableShadows(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

function createFoldTab(width, depth, material, withBrad = true) {
  const group = new THREE.Group();
  const tabGeo = new THREE.BoxGeometry(width, 0.024, depth);
  const tab = enableShadows(new THREE.Mesh(tabGeo, material), false, true);
  tab.position.y = 0.012;
  group.add(tab);

  if (withBrad) {
    const brad = createBrassBrad(0.052);
    brad.position.set(0, 0.026, 0);
    group.add(brad);
  }
  return group;
}

function createFernArchShape(direction = 1, height = 2.3, reach = 1.75) {
  // Creates a graceful overarching serrated fern frond curving inward by `direction` (+1 right, -1 left)
  const s = new THREE.Shape();
  s.moveTo(0, 0);

  // Outer edge curving upward and over
  const outerPts = [
    [0.08 * direction, height * 0.15],
    [-0.14 * direction, height * 0.36],
    [0.02 * direction, height * 0.52],
    [0.12 * direction, height * 0.68],
    [0.36 * direction, height * 0.86],
    [0.72 * direction, height * 0.99],
    [1.15 * direction, height * 1.03],
    [reach * direction, height * 0.92],
  ];

  // Add scalloped pinnate notches along outer arch
  for (let i = 0; i < outerPts.length - 1; i++) {
    const [x0, y0] = outerPts[i];
    const [x1, y1] = outerPts[i + 1];
    const mx = (x0 + x1) * 0.5 - 0.16 * direction;
    const my = (y0 + y1) * 0.5 + 0.14;
    s.quadraticCurveTo(mx, my, x1, y1);
  }

  // Tip of frond
  s.lineTo((reach + 0.1) * direction, height * 0.87);

  // Inner scalloped edge returning back to stem base
  const innerPts = [
    [1.18 * direction, height * 0.84],
    [0.78 * direction, height * 0.82],
    [0.48 * direction, height * 0.68],
    [0.32 * direction, height * 0.48],
    [0.24 * direction, height * 0.26],
    [0.22 * direction, 0],
  ];
  for (let i = 0; i < innerPts.length; i++) {
    const [ix, iy] = innerPts[i];
    const px = i === 0 ? reach * direction : innerPts[i - 1][0];
    const py = i === 0 ? height * 0.87 : innerPts[i - 1][1];
    const cx = (px + ix) * 0.5 + 0.08 * direction;
    const cy = (py + iy) * 0.5 - 0.08;
    s.quadraticCurveTo(cx, cy, ix, iy);
  }

  s.closePath();
  return s;
}

function createScallopedSunShape(outerR, innerR, rays = 14) {
  const s = new THREE.Shape();
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2;
    const aMid = ((i + 0.5) / rays) * Math.PI * 2;
    const a1 = ((i + 1) / rays) * Math.PI * 2;

    const x0 = Math.cos(a0) * innerR;
    const y0 = Math.sin(a0) * innerR;
    const xm = Math.cos(aMid) * outerR;
    const ym = Math.sin(aMid) * outerR;
    const x1 = Math.cos(a1) * innerR;
    const y1 = Math.sin(a1) * innerR;

    if (i === 0) {
      s.moveTo(x0, y0);
    }
    s.quadraticCurveTo(xm, ym, x1, y1);
  }
  s.closePath();
  return s;
}

function createSproutLeafShape(width, length) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(width * 0.95, length * 0.22, width * 0.92, length * 0.78, 0, length);
  s.bezierCurveTo(-width * 0.92, length * 0.78, -width * 0.95, length * 0.22, 0, 0);
  return s;
}

function createHillShape(width, height) {
  const s = new THREE.Shape();
  s.moveTo(-width * 0.5, 0);
  s.bezierCurveTo(-width * 0.35, height * 0.95, width * 0.35, height * 0.95, width * 0.5, 0);
  s.closePath();
  return s;
}

export function createPlate2Light() {
  const group = new THREE.Group();
  group.name = 'Plate2_ReachingForLight';

  // --- Materials ---
  const creamMat = createPaperMaterial('#fbf5e8', { washColor: '#efe2c7' });
  const terracottaMat = createPaperMaterial('#c47353', { washColor: '#a85a3d' });
  const mossDeepMat = createPaperMaterial('#3d5b47', { washColor: '#2d4635' });
  const mossMidMat = createPaperMaterial('#5c7d66', { washColor: '#486651' });
  const mossLightMat = createPaperMaterial('#789c78', { washColor: '#608361' });
  const sproutStemMat = createPaperMaterial('#6b9158', { washColor: '#547743' });
  const sproutLeafMat = createPaperMaterial('#84ab69', { washColor: '#698f51' });

  const sunOuterMat = createPaperMaterial('#e8be5a', {
    washColor: '#d9a43d',
    emissive: '#94620a',
    emissiveIntensity: 0.08,
  });
  const sunMidMat = createPaperMaterial('#f3cf6e', {
    washColor: '#e6b647',
    emissive: '#b57b12',
    emissiveIntensity: 0.12,
  });
  const sunCoreMat = createPaperMaterial('#faeaab', {
    washColor: '#f2d374',
    emissive: '#d69c24',
    emissiveIntensity: 0.16,
  });

  const brassStaticMat = createBrassMaterial();
  const brassInteractiveMat = createBrassMaterial({
    emissive: '#3d2808',
    emissiveIntensity: 0.06,
  });

  // --- Mossy Paper Base ---
  const baseMatShape = new THREE.Shape();
  baseMatShape.absellipse(-0.15, 0, 2.55, 1.35, 0, Math.PI * 2, false, 0);
  const baseMat = createPaperCutout(baseMatShape, 0.024, creamMat, false);
  baseMat.rotation.x = -Math.PI / 2;
  baseMat.position.set(0, 0.016, 0.05);
  baseMat.castShadow = false;
  baseMat.receiveShadow = true;
  group.add(baseMat);

  // Layered mossy hillocks
  const backHill = createPaperCutout(createHillShape(3.9, 0.85), 0.045, mossDeepMat, true);
  backHill.position.set(-0.2, 0.02, -0.75);
  group.add(backHill);

  const midHill = createPaperCutout(createHillShape(3.1, 0.68), 0.045, mossMidMat, true);
  midHill.position.set(-0.1, 0.02, -0.15);
  group.add(midHill);

  const frontHillLeft = createPaperCutout(createHillShape(1.9, 0.44), 0.04, mossLightMat, true);
  frontHillLeft.position.set(-0.95, 0.02, 0.48);
  group.add(frontHillLeft);

  const frontHillRight = createPaperCutout(createHillShape(1.8, 0.42), 0.04, mossLightMat, true);
  frontHillRight.position.set(0.72, 0.02, 0.52);
  group.add(frontHillRight);

  // Fold tabs pinning the moss base
  const mossTabL = createFoldTab(0.5, 0.3, creamMat, true);
  mossTabL.position.set(-2.05, 0.015, 0.45);
  group.add(mossTabL);

  const mossTabR = createFoldTab(0.5, 0.3, creamMat, true);
  mossTabR.position.set(1.58, 0.015, 0.42);
  group.add(mossTabR);

  // --- Overarching Layered Paper Ferns (Left & Right Arches) ---
  const fernGroup = new THREE.Group();
  group.add(fernGroup);

  const fernLeftBack = createPaperCutout(createFernArchShape(1, 2.55, 1.85), 0.042, mossDeepMat, true);
  fernLeftBack.position.set(-2.35, 0.02, -0.45);
  fernLeftBack.rotation.y = 0.14;
  fernGroup.add(fernLeftBack);

  const fernLeftFront = createPaperCutout(createFernArchShape(1, 2.08, 1.48), 0.04, mossMidMat, true);
  fernLeftFront.position.set(-1.95, 0.02, 0.18);
  fernLeftFront.rotation.y = 0.22;
  fernGroup.add(fernLeftFront);

  const fernRightBack = createPaperCutout(createFernArchShape(-1, 2.48, 1.78), 0.042, mossDeepMat, true);
  fernRightBack.position.set(1.95, 0.02, -0.42);
  fernRightBack.rotation.y = -0.14;
  fernGroup.add(fernRightBack);

  const fernRightFront = createPaperCutout(createFernArchShape(-1, 1.98, 1.42), 0.04, mossMidMat, true);
  fernRightFront.position.set(1.62, 0.02, 0.22);
  fernRightFront.rotation.y = -0.22;
  fernGroup.add(fernRightFront);

  // Brass brads pinning the front fern stems to the base
  const fernBradL = createBrassBrad(0.06);
  fernBradL.rotation.x = Math.PI / 2;
  fernBradL.position.set(-1.84, 0.18, 0.24);
  fernGroup.add(fernBradL);

  const fernBradR = createBrassBrad(0.06);
  fernBradR.rotation.x = Math.PI / 2;
  fernBradR.position.set(1.52, 0.18, 0.28);
  fernGroup.add(fernBradR);

  // --- Multi-Layered Golden Paper Sun (rises behind the ferns) ---
  const sunGroup = new THREE.Group();
  const SUN_Y_LOW = 0.58;
  const SUN_Y_HIGH = 2.32;
  sunGroup.position.set(-0.15, SUN_Y_LOW, -1.22);
  group.add(sunGroup);

  const sunRaysOuter = createPaperCutout(createScallopedSunShape(0.95, 0.72, 16), 0.036, sunOuterMat, true);
  sunRaysOuter.position.z = -0.04;
  sunGroup.add(sunRaysOuter);

  const sunRaysMid = createPaperCutout(createScallopedSunShape(0.74, 0.56, 12), 0.036, sunMidMat, true);
  sunRaysMid.position.z = 0.01;
  sunGroup.add(sunRaysMid);

  const sunCoreShape = new THREE.Shape();
  sunCoreShape.absarc(0, 0, 0.46, 0, Math.PI * 2, false);
  const sunCore = createPaperCutout(sunCoreShape, 0.034, sunCoreMat, true);
  sunCore.position.z = 0.06;
  sunGroup.add(sunCore);

  const sunCenterBrad = createBrassBrad(0.065);
  sunCenterBrad.rotation.x = Math.PI / 2;
  sunCenterBrad.position.set(0, 0, 0.11);
  sunGroup.add(sunCenterBrad);

  // Paper lifting strip behind the sun (visible craft mechanism)
  const liftStripGeo = new THREE.BoxGeometry(0.18, 1.9, 0.03);
  const liftStrip = enableShadows(new THREE.Mesh(liftStripGeo, creamMat));
  liftStrip.position.set(0, -0.95, -0.07);
  sunGroup.add(liftStrip);

  // Warm local point light that brightens the plate as the sun rises
  const sunLight = new THREE.PointLight(0xffd27a, 0, 8.5, 1.5);
  sunLight.position.set(-0.15, 1.6, -0.35);
  group.add(sunLight);

  // --- Young Folded Sprout (Center Hero) ---
  const sproutGroup = new THREE.Group();
  sproutGroup.position.set(-0.08, 0.18, 0.24);
  group.add(sproutGroup);

  const stemPivot = new THREE.Group();
  sproutGroup.add(stemPivot);

  const stemGeo = new THREE.CylinderGeometry(0.042, 0.062, 0.92, 12);
  stemGeo.translate(0, 0.46, 0);
  const stemMesh = enableShadows(new THREE.Mesh(stemGeo, sproutStemMat));
  stemPivot.add(stemMesh);

  // Leaf crown attaches at top of stem
  const leafCrown = new THREE.Group();
  leafCrown.position.set(0, 0.9, 0);
  sproutGroup.add(leafCrown);

  // Tiny brass hinge brad at the sprout fork
  const sproutBrad = createBrassBrad(0.052);
  sproutBrad.rotation.x = Math.PI / 2;
  sproutBrad.position.set(0, 0.02, 0.06);
  leafCrown.add(sproutBrad);

  // Left folded sage-green leaf
  const leafLeftPivot = new THREE.Group();
  leafLeftPivot.position.set(-0.02, 0, 0);
  const leafLeft = createPaperCutout(createSproutLeafShape(0.28, 0.72), 0.036, sproutLeafMat, true);
  leafLeft.position.z = -0.018;
  leafLeftPivot.add(leafLeft);
  leafCrown.add(leafLeftPivot);

  // Right folded sage-green leaf
  const leafRightPivot = new THREE.Group();
  leafRightPivot.position.set(0.02, 0, 0.015);
  const leafRight = createPaperCutout(createSproutLeafShape(0.26, 0.68), 0.036, mossLightMat, true);
  leafRight.position.z = -0.018;
  leafRightPivot.add(leafRight);
  leafCrown.add(leafRightPivot);

  // Initial folded pose
  leafLeftPivot.rotation.z = 0.16;
  leafRightPivot.rotation.z = -0.16;

  // --- Interactive: Sliding Brass-Ringed Sun Pull-Tab (Right Edge) ---
  const sliderTrackGroup = new THREE.Group();
  sliderTrackGroup.position.set(2.58, 0.025, 0.62);
  sliderTrackGroup.rotation.y = -0.18;
  group.add(sliderTrackGroup);

  // Cardstock slider sleeve / slot resting neatly on the right page
  const sleeveShape = new THREE.Shape();
  sleeveShape.moveTo(-0.55, -0.32);
  sleeveShape.lineTo(0.55, -0.32);
  sleeveShape.lineTo(0.55, 0.32);
  sleeveShape.lineTo(-0.55, 0.32);
  sleeveShape.closePath();
  const sleeveMesh = createPaperCutout(sleeveShape, 0.055, creamMat, true);
  sleeveMesh.rotation.x = -Math.PI / 2;
  sleeveMesh.position.y = 0.032;
  sliderTrackGroup.add(sleeveMesh);

  // Terracotta decorative trim strips on the sleeve
  const trimGeo = new THREE.BoxGeometry(0.95, 0.018, 0.075);
  const trimTop = enableShadows(new THREE.Mesh(trimGeo, terracottaMat));
  trimTop.position.set(0, 0.07, -0.22);
  sliderTrackGroup.add(trimTop);

  const trimBot = enableShadows(new THREE.Mesh(trimGeo, terracottaMat));
  trimBot.position.set(0, 0.07, 0.22);
  sliderTrackGroup.add(trimBot);

  // Brass brads fastening the sleeve corners
  const sleeveBrad1 = createBrassBrad(0.05);
  sleeveBrad1.position.set(-0.42, 0.08, -0.22);
  sliderTrackGroup.add(sleeveBrad1);

  const sleeveBrad2 = createBrassBrad(0.05);
  sleeveBrad2.position.set(-0.42, 0.08, 0.22);
  sliderTrackGroup.add(sleeveBrad2);

  // Movable Pull-Tab Assembly (slides outward/upward along +x)
  const pullTabGroup = new THREE.Group();
  const TAB_X_IN = 0.22;
  const TAB_X_OUT = 0.88;
  pullTabGroup.position.set(TAB_X_IN, 0.09, 0);
  sliderTrackGroup.add(pullTabGroup);

  // Cardstock pull strip
  const stripGeo = new THREE.BoxGeometry(0.88, 0.04, 0.32);
  const stripMesh = enableShadows(new THREE.Mesh(stripGeo, sunOuterMat));
  stripMesh.position.set(-0.18, 0, 0);
  pullTabGroup.add(stripMesh);

  // Gleaming brass collar holding the ring
  const collarGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.065, 16);
  const collarMesh = enableShadows(new THREE.Mesh(collarGeo, brassInteractiveMat));
  collarMesh.position.set(0.24, 0.01, 0);
  pullTabGroup.add(collarMesh);

  // Gleaming brass pull-ring
  const ringGeo = new THREE.TorusGeometry(0.2, 0.044, 14, 28);
  const ringMesh = enableShadows(new THREE.Mesh(ringGeo, brassInteractiveMat));
  ringMesh.rotation.x = Math.PI / 2 - 0.22;
  ringMesh.position.set(0.46, 0.05, 0);
  pullTabGroup.add(ringMesh);

  // Generous invisible hit-target around the pull-tab & ring
  const hitGeo = new THREE.BoxGeometry(1.35, 0.58, 0.85);
  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const tabHitTarget = new THREE.Mesh(hitGeo, hitMat);
  tabHitTarget.position.set(0.22, 0.14, 0);
  pullTabGroup.add(tabHitTarget);

  // --- State ---
  let triggered = false;
  let hovered = false;
  let hoverBlend = 0;
  let sunProgress = 0;
  let pulseTime = 0;

  const interactiveObjects = [ringMesh, collarMesh, stripMesh, tabHitTarget];

  function isTriggered() {
    return triggered;
  }

  function trigger() {
    const wasTriggered = triggered;
    triggered = true;
    pulseTime = 1.0;
    return !wasTriggered;
  }

  function setHover(isHovered) {
    hovered = Boolean(isHovered);
  }

  function reset() {
    triggered = false;
    hovered = false;
    hoverBlend = 0;
    sunProgress = 0;
    pulseTime = 0;

    pullTabGroup.position.set(TAB_X_IN, 0.09, 0);
    pullTabGroup.scale.set(1, 1, 1);
    brassInteractiveMat.emissiveIntensity = 0.06;

    sunGroup.position.set(-0.15, SUN_Y_LOW, -1.22);
    sunGroup.scale.set(1, 1, 1);
    sunRaysOuter.rotation.z = 0;
    sunRaysMid.rotation.z = 0;
    sunLight.intensity = 0;

    stemPivot.scale.set(1, 1, 1);
    leafCrown.position.y = 0.9;
    leafLeftPivot.rotation.set(0, 0, 0.16);
    leafRightPivot.rotation.set(0, 0, -0.16);
    sproutGroup.rotation.set(0, 0, 0);
  }

  function update(dt, elapsed) {
    const clampedDt = Math.min(dt, 0.05);
    const damp = 1 - Math.exp(-7.5 * clampedDt);

    // Hover feedback on brass pull-ring
    hoverBlend += ((hovered ? 1 : 0) - hoverBlend) * damp;
    brassInteractiveMat.emissiveIntensity = 0.06 + hoverBlend * 0.58;
    const hoverScale = 1 + hoverBlend * 0.07;
    pullTabGroup.scale.setScalar(hoverScale);

    // Sun & pull-tab progress
    if (triggered) {
      sunProgress = Math.min(1, sunProgress + clampedDt * 0.72);
    }
    pulseTime = Math.max(0, pulseTime - clampedDt * 1.4);
    const pulseWave = Math.sin(pulseTime * Math.PI) * pulseTime;

    const ease = 1 - Math.pow(1 - sunProgress, 3);

    // Slide brass pull-tab outward and slightly upward
    const idleNudge = !triggered ? Math.sin(elapsed * 2.4) * 0.035 : 0;
    const targetTabX =
      THREE.MathUtils.lerp(TAB_X_IN, TAB_X_OUT, ease) +
      hoverBlend * 0.05 +
      pulseWave * 0.08 +
      idleNudge;
    pullTabGroup.position.x += (targetTabX - pullTabGroup.position.x) * damp;
    pullTabGroup.position.y = 0.09 + ease * 0.14;

    // Raise multi-layered golden sun behind ferns
    sunGroup.position.y = THREE.MathUtils.lerp(SUN_Y_LOW, SUN_Y_HIGH, ease);
    const sunScale = 0.88 + ease * 0.16 + pulseWave * 0.08;
    sunGroup.scale.setScalar(sunScale);

    // Gently rotate scalloped sun rays
    sunRaysOuter.rotation.z = elapsed * (0.12 + ease * 0.18);
    sunRaysMid.rotation.z = -elapsed * (0.08 + ease * 0.12);

    // Brighten warm local point light & sun glow
    sunLight.position.y = sunGroup.position.y - 0.15;
    sunLight.intensity = ease * 2.65 + pulseWave * 0.8;
    sunOuterMat.emissiveIntensity = 0.08 + ease * 0.22 + pulseWave * 0.15;
    sunMidMat.emissiveIntensity = 0.12 + ease * 0.28 + pulseWave * 0.18;
    sunCoreMat.emissiveIntensity = 0.16 + ease * 0.34 + pulseWave * 0.22;

    // Sprout stretches taller & its two folded sage-green leaves gracefully unfurl
    const stemScaleY = 1 + ease * 0.62;
    stemPivot.scale.set(1, stemScaleY, 1);
    leafCrown.position.y = 0.9 * stemScaleY;

    const breeze = Math.sin(elapsed * 1.9) * 0.045 * (0.4 + ease * 0.6);
    sproutGroup.rotation.z = breeze;

    const unfurlAngle = 0.16 + ease * 0.72 + pulseWave * 0.08;
    leafLeftPivot.rotation.z = unfurlAngle + breeze * 0.5;
    leafRightPivot.rotation.z = -unfurlAngle + breeze * 0.5;
    leafLeftPivot.rotation.x = -ease * 0.14;
    leafRightPivot.rotation.x = -ease * 0.14;

    // Subtle fern arch breathing toward light
    fernLeftFront.rotation.z = ease * 0.045 + Math.sin(elapsed * 1.4) * 0.012;
    fernRightFront.rotation.z = -ease * 0.045 - Math.sin(elapsed * 1.4 + 1) * 0.012;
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

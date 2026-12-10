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
  const tabGeo = new THREE.BoxGeometry(width, 0.025, depth);
  const tab = enableShadows(new THREE.Mesh(tabGeo, material), false, true);
  tab.position.y = 0.0125;
  group.add(tab);

  if (withBrad) {
    const brad = createBrassBrad(0.055);
    brad.position.set(0, 0.028, 0);
    group.add(brad);
  }
  return group;
}

function createOvalShape(rx, ry) {
  const s = new THREE.Shape();
  s.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
  return s;
}

function createTeardropShape(width, height) {
  const s = new THREE.Shape();
  s.moveTo(0, height * 0.55);
  s.bezierCurveTo(
    width * 0.65,
    height * 0.08,
    width * 0.55,
    -height * 0.48,
    0,
    -height * 0.48
  );
  s.bezierCurveTo(
    -width * 0.55,
    -height * 0.48,
    -width * 0.65,
    height * 0.08,
    0,
    height * 0.55
  );
  return s;
}

function createLeafShape(width, length) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(width, length * 0.25, width * 0.85, length * 0.8, 0, length);
  s.bezierCurveTo(-width * 0.85, length * 0.8, -width, length * 0.25, 0, 0);
  return s;
}

function createMoundShape(leftX, rightX, peakX, peakY, wobble = 0) {
  const s = new THREE.Shape();
  s.moveTo(leftX, 0);
  s.bezierCurveTo(
    leftX + (peakX - leftX) * 0.28,
    peakY * (0.72 + wobble),
    peakX - (peakX - leftX) * 0.32,
    peakY * 1.04,
    peakX,
    peakY
  );
  s.bezierCurveTo(
    peakX + (rightX - peakX) * 0.34,
    peakY * (1.02 - wobble),
    rightX - (rightX - peakX) * 0.26,
    peakY * 0.68,
    rightX,
    0
  );
  s.closePath();
  return s;
}

function createGrassTuftShape(scale = 1) {
  const s = new THREE.Shape();
  s.moveTo(-0.22 * scale, 0);
  s.quadraticCurveTo(-0.26 * scale, 0.28 * scale, -0.32 * scale, 0.44 * scale);
  s.quadraticCurveTo(-0.14 * scale, 0.24 * scale, -0.08 * scale, 0.16 * scale);
  s.quadraticCurveTo(-0.04 * scale, 0.38 * scale, 0.02 * scale, 0.58 * scale);
  s.quadraticCurveTo(0.08 * scale, 0.34 * scale, 0.11 * scale, 0.18 * scale);
  s.quadraticCurveTo(0.22 * scale, 0.32 * scale, 0.31 * scale, 0.42 * scale);
  s.quadraticCurveTo(0.24 * scale, 0.18 * scale, 0.22 * scale, 0);
  s.closePath();
  return s;
}

export function createPlate1Seed() {
  const group = new THREE.Group();
  group.name = 'Plate1_TheSleepySeed';

  // --- Materials ---
  const creamMat = createPaperMaterial('#fbf5e8', { washColor: '#efe2c8' });
  const soilDarkMat = createPaperMaterial('#4d3828', { washColor: '#362519' });
  const soilMidMat = createPaperMaterial('#6f533c', { washColor: '#59402c' });
  const soilWarmMat = createPaperMaterial('#85654a', { washColor: '#6d5039' });
  const chamberMat = createPaperMaterial('#352418', { washColor: '#24170e', roughness: 0.95 });
  const sageMat = createPaperMaterial('#5c7d66', { washColor: '#476550' });
  const sproutLightMat = createPaperMaterial('#8bb06c', { washColor: '#6e9452' });
  const sproutMidMat = createPaperMaterial('#6d9458', { washColor: '#557945' });
  const terracottaMat = createPaperMaterial('#c47353', { washColor: '#a6583b' });
  const pebbleLightMat = createPaperMaterial('#b6a793', { washColor: '#9c8c78' });
  const pebbleMidMat = createPaperMaterial('#948470', { washColor: '#7a6b59' });
  const rootMat = createPaperMaterial('#e5d1a8', { washColor: '#cdb689' });
  const seedBodyMat = createPaperMaterial('#523a27', { washColor: '#2e241b' });
  const waterDropMat = createPaperMaterial('#96c5d8', {
    washColor: '#c2e2ee',
    roughness: 0.38,
    metalness: 0.08,
  });

  const brassStaticMat = createBrassMaterial();
  const brassInteractiveMat = createBrassMaterial({
    emissive: '#3d2808',
    emissiveIntensity: 0.06,
  });

  // --- Base Ground Mat & Folded Anchor Tabs ---
  const baseMatShape = new THREE.Shape();
  baseMatShape.absellipse(-0.2, 0, 2.7, 1.35, 0, Math.PI * 2, false, 0);
  const baseMat = createPaperCutout(baseMatShape, 0.025, creamMat, false);
  baseMat.rotation.x = -Math.PI / 2;
  baseMat.position.set(0, 0.016, 0.15);
  baseMat.castShadow = false;
  baseMat.receiveShadow = true;
  group.add(baseMat);

  const groundStripShape = new THREE.Shape();
  groundStripShape.absellipse(-0.35, 0, 2.15, 0.92, 0, Math.PI * 2, false, 0);
  const groundStrip = createPaperCutout(groundStripShape, 0.022, soilWarmMat, false);
  groundStrip.rotation.x = -Math.PI / 2;
  groundStrip.position.set(0, 0.036, 0.12);
  groundStrip.castShadow = false;
  groundStrip.receiveShadow = true;
  group.add(groundStrip);

  // Fold tabs anchoring the mound to the book page
  const leftTab = createFoldTab(0.55, 0.32, creamMat, true);
  leftTab.position.set(-2.15, 0.015, 0.45);
  leftTab.rotation.y = 0.25;
  group.add(leftTab);

  const rightTab = createFoldTab(0.52, 0.3, creamMat, true);
  rightTab.position.set(1.22, 0.015, 0.58);
  rightTab.rotation.y = -0.22;
  group.add(rightTab);

  // --- Layered Paper Soil Mound (straddling x = 0) ---
  const moundGroup = new THREE.Group();
  group.add(moundGroup);

  // Back silhouette layer
  const backMoundShape = createMoundShape(-2.45, 1.55, -0.35, 1.62, 0.06);
  const backMound = createPaperCutout(backMoundShape, 0.045, soilDarkMat, true);
  backMound.position.set(0, 0.02, -0.55);
  moundGroup.add(backMound);

  // Mid silhouette layer (recessed backing for cutaway interior)
  const midMoundShape = createMoundShape(-2.22, 1.4, -0.25, 1.48, -0.04);
  const midMound = createPaperCutout(midMoundShape, 0.045, soilMidMat, true);
  midMound.position.set(0, 0.02, -0.18);
  moundGroup.add(midMound);

  // Dark earthy interior wall right behind cutaway window
  const interiorShape = new THREE.Shape();
  interiorShape.absellipse(-0.08, 0.58, 0.78, 0.48, 0, Math.PI * 2, false, 0);
  const interiorWall = createPaperCutout(interiorShape, 0.03, chamberMat, false);
  interiorWall.position.set(0, 0.02, 0.04);
  moundGroup.add(interiorWall);

  // Front mound layer WITH recessed cutaway window hole
  const frontMoundShape = createMoundShape(-2.05, 1.32, -0.15, 1.38, 0.02);
  const windowHole = new THREE.Path();
  windowHole.absellipse(-0.08, 0.58, 0.62, 0.38, 0, Math.PI * 2, true, 0);
  frontMoundShape.holes.push(windowHole);

  const frontMound = createPaperCutout(frontMoundShape, 0.055, soilWarmMat, true);
  frontMound.position.set(0, 0.02, 0.34);
  moundGroup.add(frontMound);

  // Cream paper frame around the cutaway window
  const frameShape = new THREE.Shape();
  frameShape.absellipse(-0.08, 0.58, 0.71, 0.46, 0, Math.PI * 2, false, 0);
  const frameInner = new THREE.Path();
  frameInner.absellipse(-0.08, 0.58, 0.61, 0.37, 0, Math.PI * 2, true, 0);
  frameShape.holes.push(frameInner);
  const windowFrame = createPaperCutout(frameShape, 0.032, creamMat, true);
  windowFrame.position.set(0, 0.02, 0.4);
  moundGroup.add(windowFrame);

  // Tiny brass brads pinning the cutaway window frame
  const bradWinL = createBrassBrad(0.052);
  bradWinL.rotation.x = Math.PI / 2;
  bradWinL.position.set(-0.74, 0.6, 0.44);
  moundGroup.add(bradWinL);

  const bradWinR = createBrassBrad(0.052);
  bradWinR.rotation.x = Math.PI / 2;
  bradWinR.position.set(0.58, 0.6, 0.44);
  moundGroup.add(bradWinR);

  // Grass tufts flanking the soil mound
  const tuftConfigs = [
    { x: -1.85, z: 0.45, scale: 0.95, rotY: 0.18, mat: sageMat },
    { x: -1.42, z: -0.32, scale: 1.15, rotY: -0.1, mat: sproutMidMat },
    { x: 1.05, z: -0.28, scale: 1.0, rotY: 0.14, mat: sageMat },
    { x: -2.25, z: -0.05, scale: 0.8, rotY: 0.25, mat: sproutMidMat },
  ];
  for (const tc of tuftConfigs) {
    const tuft = createPaperCutout(createGrassTuftShape(tc.scale), 0.035, tc.mat, true);
    tuft.position.set(tc.x, 0.02, tc.z);
    tuft.rotation.y = tc.rotY;
    moundGroup.add(tuft);
  }

  // --- Layered Paper Pebbles (inside cutaway & along mound base) ---
  const pebbleSpecs = [
    // Inside cutaway window
    { x: -0.45, y: 0.34, z: 0.12, rx: 0.14, ry: 0.09, rot: 0.2, mat: pebbleLightMat },
    { x: 0.34, y: 0.36, z: 0.13, rx: 0.16, ry: 0.1, rot: -0.25, mat: pebbleMidMat },
    { x: -0.26, y: 0.27, z: 0.19, rx: 0.1, ry: 0.065, rot: 0.12, mat: pebbleMidMat },
    { x: 0.16, y: 0.28, z: 0.18, rx: 0.11, ry: 0.075, rot: -0.1, mat: pebbleLightMat },
    // Along front outside base
    { x: -1.48, y: 0.12, z: 0.56, rx: 0.18, ry: 0.11, rot: 0.15, mat: pebbleLightMat },
    { x: -1.16, y: 0.1, z: 0.64, rx: 0.13, ry: 0.08, rot: -0.2, mat: pebbleMidMat },
    { x: 0.88, y: 0.11, z: 0.58, rx: 0.15, ry: 0.09, rot: 0.18, mat: pebbleLightMat },
  ];
  for (const p of pebbleSpecs) {
    const pebble = createPaperCutout(createOvalShape(p.rx, p.ry), 0.038, p.mat, true);
    pebble.position.set(p.x, p.y, p.z);
    pebble.rotation.z = p.rot;
    moundGroup.add(pebble);
  }

  // --- Small Resting Dandelion Seed tucked in the crease inside cutaway ---
  const seedGroup = new THREE.Group();
  seedGroup.position.set(-0.04, 0.68, 0.2);
  seedGroup.rotation.z = -0.32;
  moundGroup.add(seedGroup);

  const seedBody = createPaperCutout(createTeardropShape(0.11, 0.22), 0.035, seedBodyMat, true);
  seedGroup.add(seedBody);

  // Tiny folded cream parachute tuft on top of the sleeping seed
  const seedTuftShape = new THREE.Shape();
  seedTuftShape.moveTo(0, 0);
  seedTuftShape.lineTo(-0.11, 0.14);
  seedTuftShape.quadraticCurveTo(0, 0.18, 0.11, 0.14);
  seedTuftShape.closePath();
  const seedTuft = createPaperCutout(seedTuftShape, 0.022, creamMat, false);
  seedTuft.position.set(0, 0.09, 0.006);
  seedGroup.add(seedTuft);

  // --- Branched Paper Root (unfolds downward inside cutaway window) ---
  const rootPivot = new THREE.Group();
  rootPivot.position.set(-0.05, 0.6, 0.15);
  moundGroup.add(rootPivot);

  function createRootBranch(points, width) {
    const s = new THREE.Shape();
    s.moveTo(points[0][0] - width * 0.5, points[0][1]);
    for (let i = 1; i < points.length; i++) {
      const t = i / (points.length - 1);
      const w = width * (1 - t * 0.65);
      s.lineTo(points[i][0] - w * 0.5, points[i][1]);
    }
    for (let i = points.length - 1; i >= 0; i--) {
      const t = i / (points.length - 1);
      const w = width * (1 - t * 0.65);
      s.lineTo(points[i][0] + w * 0.5, points[i][1]);
    }
    s.closePath();
    return createPaperCutout(s, 0.028, rootMat, false);
  }

  const rootCenter = createRootBranch(
    [
      [0, 0],
      [-0.03, -0.14],
      [0.02, -0.28],
      [-0.02, -0.4],
    ],
    0.055
  );
  rootPivot.add(rootCenter);

  const rootLeftPivot = new THREE.Group();
  rootLeftPivot.position.set(-0.02, -0.1, 0.005);
  const rootLeft = createRootBranch(
    [
      [0, 0],
      [-0.12, -0.1],
      [-0.26, -0.22],
      [-0.36, -0.26],
    ],
    0.045
  );
  rootLeftPivot.add(rootLeft);
  rootPivot.add(rootLeftPivot);

  const rootRightPivot = new THREE.Group();
  rootRightPivot.position.set(0.01, -0.12, 0.008);
  const rootRight = createRootBranch(
    [
      [0, 0],
      [0.13, -0.1],
      [0.25, -0.2],
      [0.34, -0.25],
    ],
    0.045
  );
  rootRightPivot.add(rootRight);
  rootPivot.add(rootRightPivot);

  rootPivot.scale.set(0.001, 0.001, 0.001);
  rootPivot.visible = false;

  // --- Tender Green Paper Bud (peeks out of top of soil mound) ---
  const budGroup = new THREE.Group();
  budGroup.position.set(-0.14, 1.24, 0.14);
  moundGroup.add(budGroup);

  const budStemGeo = new THREE.CylinderGeometry(0.032, 0.042, 0.36, 10);
  const budStem = enableShadows(new THREE.Mesh(budStemGeo, sproutMidMat));
  budStem.position.y = 0.18;
  budGroup.add(budStem);

  const budLeafLeftPivot = new THREE.Group();
  budLeafLeftPivot.position.set(-0.01, 0.33, 0);
  const budLeafLeft = createPaperCutout(createLeafShape(0.18, 0.42), 0.03, sproutLightMat, true);
  budLeafLeft.position.z = -0.015;
  budLeafLeftPivot.add(budLeafLeft);
  budGroup.add(budLeafLeftPivot);

  const budLeafRightPivot = new THREE.Group();
  budLeafRightPivot.position.set(0.01, 0.33, 0.01);
  const budLeafRight = createPaperCutout(createLeafShape(0.16, 0.38), 0.03, sproutMidMat, true);
  budLeafRight.position.z = -0.015;
  budLeafRightPivot.add(budLeafRight);
  budGroup.add(budLeafRightPivot);

  budGroup.scale.set(0.001, 0.001, 0.001);
  budGroup.visible = false;

  // --- Interactive: Brass-Rimmed Paper Watering Can (right side) ---
  const canStandGroup = new THREE.Group();
  canStandGroup.position.set(1.98, 0.02, 0.38);
  group.add(canStandGroup);

  // Folded paper tab / stand propping the watering can
  const standBaseTab = createFoldTab(0.85, 0.65, creamMat, true);
  canStandGroup.add(standBaseTab);

  const propShape = new THREE.Shape();
  propShape.moveTo(-0.34, 0);
  propShape.lineTo(0.34, 0);
  propShape.lineTo(0.22, 0.52);
  propShape.lineTo(-0.22, 0.52);
  propShape.closePath();
  const propBack = createPaperCutout(propShape, 0.04, creamMat, true);
  propBack.position.set(0, 0.02, -0.18);
  propBack.rotation.x = 0.14;
  canStandGroup.add(propBack);

  // Pivot for tilting watering can
  const canPivot = new THREE.Group();
  canPivot.position.set(-0.12, 0.62, 0.02);
  canStandGroup.add(canPivot);

  // Brass hinge brad at the watering can pivot
  const canHingeBrad = createBrassBrad(0.075);
  canHingeBrad.rotation.x = Math.PI / 2;
  canHingeBrad.position.set(0, -0.1, 0.34);
  canPivot.add(canHingeBrad);

  // Can body (layered terracotta cardstock cylinder)
  const canBodyGroup = new THREE.Group();
  canBodyGroup.position.set(0.1, 0.25, 0);
  canPivot.add(canBodyGroup);

  const canBodyGeo = new THREE.CylinderGeometry(0.32, 0.38, 0.68, 22);
  const canBody = enableShadows(new THREE.Mesh(canBodyGeo, terracottaMat));
  canBodyGroup.add(canBody);

  // Cream decorative paper band around the can
  const canBandGeo = new THREE.CylinderGeometry(0.352, 0.365, 0.14, 22);
  const canBand = enableShadows(new THREE.Mesh(canBandGeo, creamMat));
  canBand.position.y = -0.02;
  canBodyGroup.add(canBand);

  // Gleaming brass top rim & bottom rim
  const topRimGeo = new THREE.TorusGeometry(0.325, 0.036, 12, 28);
  const topRim = enableShadows(new THREE.Mesh(topRimGeo, brassInteractiveMat));
  topRim.rotation.x = Math.PI / 2;
  topRim.position.y = 0.34;
  canBodyGroup.add(topRim);

  const bottomRimGeo = new THREE.TorusGeometry(0.382, 0.028, 10, 28);
  const bottomRim = enableShadows(new THREE.Mesh(bottomRimGeo, brassStaticMat));
  bottomRim.rotation.x = Math.PI / 2;
  bottomRim.position.y = -0.33;
  canBodyGroup.add(bottomRim);

  // Dark interior cap inside top rim
  const canInnerGeo = new THREE.CircleGeometry(0.3, 20);
  const canInner = enableShadows(new THREE.Mesh(canInnerGeo, chamberMat), false, true);
  canInner.rotation.x = -Math.PI / 2;
  canInner.position.y = 0.31;
  canBodyGroup.add(canInner);

  // Angled paper spout pointing left toward the soil mound
  const spoutGroup = new THREE.Group();
  spoutGroup.position.set(-0.34, -0.06, 0);
  spoutGroup.rotation.z = 0.62;
  canBodyGroup.add(spoutGroup);

  const spoutGeo = new THREE.CylinderGeometry(0.055, 0.11, 0.72, 14);
  const spoutMesh = enableShadows(new THREE.Mesh(spoutGeo, terracottaMat));
  spoutMesh.position.y = 0.34;
  spoutGroup.add(spoutMesh);

  // Gleaming brass spout rose / rim
  const roseConeGeo = new THREE.CylinderGeometry(0.14, 0.06, 0.14, 16);
  const roseCone = enableShadows(new THREE.Mesh(roseConeGeo, brassInteractiveMat));
  roseCone.position.y = 0.74;
  spoutGroup.add(roseCone);

  const roseRimGeo = new THREE.TorusGeometry(0.14, 0.024, 10, 20);
  const roseRim = enableShadows(new THREE.Mesh(roseRimGeo, brassInteractiveMat));
  roseRim.rotation.x = Math.PI / 2;
  roseRim.position.y = 0.81;
  spoutGroup.add(roseRim);

  // Prominent curved gleaming brass handle (right & top of can)
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.28, 0.28, 0),
    new THREE.Vector3(0.56, 0.44, 0),
    new THREE.Vector3(0.68, 0.08, 0),
    new THREE.Vector3(0.58, -0.24, 0),
    new THREE.Vector3(0.35, -0.24, 0),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 28, 0.044, 12, false);
  const handleMesh = enableShadows(new THREE.Mesh(handleGeo, brassInteractiveMat));
  canBodyGroup.add(handleMesh);

  // Small brass rivets fastening the handle
  const rivetTop = createBrassBrad(0.052);
  rivetTop.rotation.z = -Math.PI / 2;
  rivetTop.position.set(0.33, 0.25, 0);
  canBodyGroup.add(rivetTop);

  const rivetBot = createBrassBrad(0.052);
  rivetBot.rotation.z = -Math.PI / 2;
  rivetBot.position.set(0.37, -0.23, 0);
  canBodyGroup.add(rivetBot);

  // Generous invisible hit-target for child-friendly clicking
  const hitGeo = new THREE.SphereGeometry(0.82, 12, 10);
  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const canHitTarget = new THREE.Mesh(hitGeo, hitMat);
  canHitTarget.position.set(0.12, 0.06, 0);
  canBodyGroup.add(canHitTarget);

  // --- Animated Paper Water Droplets ---
  const dropletsGroup = new THREE.Group();
  group.add(dropletsGroup);

  const droplets = [];
  const dropCount = 9;
  for (let i = 0; i < dropCount; i++) {
    const dropMesh = createPaperCutout(createTeardropShape(0.085, 0.15), 0.025, waterDropMat, false);
    dropMesh.visible = false;
    dropletsGroup.add(dropMesh);
    droplets.push({
      mesh: dropMesh,
      delay: i * 0.14,
      spreadX: ((i % 3) - 1) * 0.12,
      spreadZ: (Math.sin(i * 2.3) * 0.12),
    });
  }

  // --- Interactive & Animation State ---
  let triggered = false;
  let hovered = false;
  let hoverBlend = 0;

  let pourActive = false;
  let pourTime = 0;
  const POUR_DURATION = 2.5;

  let growthProgress = 0;
  let budBounce = 0;

  const interactiveObjects = [
    handleMesh,
    topRim,
    roseCone,
    roseRim,
    canBody,
    canHitTarget,
  ];

  function isTriggered() {
    return triggered;
  }

  function trigger() {
    const wasTriggered = triggered;
    triggered = true;
    pourActive = true;
    pourTime = 0;
    if (wasTriggered) {
      budBounce = 1;
    }
    return !wasTriggered;
  }

  function setHover(isHovered) {
    hovered = Boolean(isHovered);
  }

  function reset() {
    triggered = false;
    hovered = false;
    hoverBlend = 0;
    pourActive = false;
    pourTime = 0;
    growthProgress = 0;
    budBounce = 0;

    canPivot.rotation.set(0, 0, 0);
    canBodyGroup.scale.set(1, 1, 1);
    brassInteractiveMat.emissiveIntensity = 0.06;

    rootPivot.scale.set(0.001, 0.001, 0.001);
    rootPivot.visible = false;
    rootLeftPivot.rotation.set(0, 0, 0);
    rootRightPivot.rotation.set(0, 0, 0);

    budGroup.scale.set(0.001, 0.001, 0.001);
    budGroup.position.set(-0.14, 1.24, 0.14);
    budGroup.visible = false;
    budLeafLeftPivot.rotation.set(0, 0, 0);
    budLeafRightPivot.rotation.set(0, 0, 0);

    for (const d of droplets) {
      d.mesh.visible = false;
    }
  }

  function update(dt, elapsed) {
    const clampedDt = Math.min(dt, 0.05);
    const damp = 1 - Math.exp(-8 * clampedDt);

    // Hover highlight on brass handle & rims
    hoverBlend += ((hovered ? 1 : 0) - hoverBlend) * damp;
    brassInteractiveMat.emissiveIntensity = 0.06 + hoverBlend * 0.55;
    const hoverScale = 1 + hoverBlend * 0.045;
    canBodyGroup.scale.setScalar(hoverScale);

    // Watering can tilt & droplets
    let targetTilt = hovered && !pourActive ? 0.09 : 0;
    if (pourActive) {
      pourTime += clampedDt;
      if (pourTime < 0.45) {
        const t = pourTime / 0.45;
        targetTilt = 0.66 * (t * t * (3 - 2 * t));
      } else if (pourTime < 1.85) {
        targetTilt = 0.66 + Math.sin(pourTime * 6) * 0.03;
      } else if (pourTime < POUR_DURATION) {
        const t = (pourTime - 1.85) / (POUR_DURATION - 1.85);
        targetTilt = 0.66 * (1 - t * t * (3 - 2 * t));
      } else {
        pourActive = false;
        targetTilt = 0;
      }

      // Animate paper water droplets arcing from spout into soil top
      const startX = 0.86;
      const startY = 1.48;
      const startZ = 0.36;
      const endX = -0.14;
      const endY = 1.32;
      const endZ = 0.16;

      for (const d of droplets) {
        const localT = (pourTime - 0.32 - d.delay) / 0.72;
        if (localT > 0 && localT < 1 && pourTime < 2.05) {
          d.mesh.visible = true;
          const x = THREE.MathUtils.lerp(startX, endX + d.spreadX, localT);
          const z = THREE.MathUtils.lerp(startZ, endZ + d.spreadZ, localT);
          const arcY =
            THREE.MathUtils.lerp(startY, endY, localT) +
            Math.sin(localT * Math.PI) * 0.48;
          d.mesh.position.set(x, arcY, z);

          // Orient teardrop along velocity arc
          const tangentSlope = (endY - startY) + Math.cos(localT * Math.PI) * Math.PI * 0.48;
          d.mesh.rotation.z = Math.atan2(tangentSlope, endX - startX) - Math.PI / 2;

          const s = Math.sin(localT * Math.PI) * 0.95 + 0.15;
          d.mesh.scale.setScalar(s);
        } else {
          d.mesh.visible = false;
        }
      }
    } else {
      for (const d of droplets) {
        d.mesh.visible = false;
      }
    }

    // Idle gentle invitation sway before first trigger
    const idleLift = !triggered ? Math.sin(elapsed * 2.2) * 0.025 : 0;
    canPivot.rotation.z += (targetTilt + idleLift - canPivot.rotation.z) * damp;

    // Growth of roots & tender green bud after water reaches the soil
    if (triggered && (!pourActive || pourTime > 0.75)) {
      growthProgress = Math.min(1, growthProgress + clampedDt * 0.85);
    }

    if (growthProgress > 0.001) {
      // Smooth ease-out back for lively paper pop-up
      const easeOut = 1 - Math.pow(1 - growthProgress, 3);

      // Root unfolds downward inside cutaway window
      rootPivot.visible = true;
      rootPivot.scale.set(
        0.3 + easeOut * 0.7,
        Math.max(0.01, easeOut),
        1
      );
      rootLeftPivot.rotation.z = (1 - easeOut) * 0.65;
      rootRightPivot.rotation.z = -(1 - easeOut) * 0.65;

      // Tender green bud peeks out of the top of the soil
      const budT = Math.max(0, (growthProgress - 0.18) / 0.82);
      const budEase = 1 - Math.pow(1 - budT, 3);
      if (budT > 0.001) {
        budGroup.visible = true;
        budBounce = Math.max(0, budBounce - clampedDt * 2.2);
        const bounceScale = 1 + Math.sin(budBounce * Math.PI * 2) * 0.12 * budBounce;

        budGroup.position.y = 1.2 + budEase * 0.16;
        budGroup.scale.set(budEase * bounceScale, budEase * bounceScale, budEase);

        const sway = Math.sin(elapsed * 2.0) * 0.05 * budEase;
        budGroup.rotation.z = sway;
        budLeafLeftPivot.rotation.z = 0.08 + budEase * 0.56 + sway * 0.5;
        budLeafRightPivot.rotation.z = -0.08 - budEase * 0.52 + sway * 0.5;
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

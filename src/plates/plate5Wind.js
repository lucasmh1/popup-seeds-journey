import * as THREE from 'three';
import {
  createPaperMaterial,
  createBrassMaterial,
  createPaperCutout,
  createBrassBrad,
} from '../textures.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function makeRollingHillShape(width, peaks) {
  const shape = new THREE.Shape();
  const half = width / 2;
  shape.moveTo(-half, 0);
  shape.lineTo(-half, peaks[0][1] * 0.6);

  for (let i = 0; i < peaks.length; i++) {
    const prevX = i === 0 ? -half : peaks[i - 1][0];
    const prevY = i === 0 ? peaks[0][1] * 0.6 : peaks[i - 1][1];
    const [px, py] = peaks[i];
    const midX = (prevX + px) * 0.5;
    shape.quadraticCurveTo(midX, Math.max(prevY, py) + 0.12, px, py);
  }

  shape.lineTo(half, 0);
  shape.closePath();
  return shape;
}

function makeSerratedLeafShape(length = 0.98, width = 0.27) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  const notches = 4;
  for (let i = 0; i < notches; i++) {
    const t1 = (i + 0.65) / notches;
    const t2 = (i + 1) / notches;
    const wOut = width * Math.sin(t1 * Math.PI * 0.88 + 0.15);
    const wIn = width * 0.42 * Math.sin(t2 * Math.PI * 0.85 + 0.1);
    shape.lineTo(wOut, length * t1);
    shape.lineTo(wIn, length * t2);
  }
  shape.lineTo(0, length * 1.06);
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

function makePaperStarShape(points = 5, outerR = 0.12, innerR = 0.05) {
  const shape = new THREE.Shape();
  const total = points * 2;
  for (let i = 0; i < total; i++) {
    const a = (i / total) * Math.PI * 2 - Math.PI * 0.5;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function makeCrescentMoonShape(radius = 0.24) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, radius, 0.45, Math.PI * 2 - 0.45, false);
  shape.absarc(radius * 0.45, 0.02, radius * 0.78, Math.PI * 2 - 0.85, 0.85, true);
  shape.closePath();
  return shape;
}

function buildWindRibbonGeometry(curve, segments = 40, maxHalfWidth = 0.08) {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    // Taper width at both ends like a delicate paper curl
    const halfW = maxHalfWidth * Math.sin(t * Math.PI);
    const side = frames.binormals[i].clone().normalize();

    const pL = p.clone().addScaledVector(side, -halfW);
    const pR = p.clone().addScaledVector(side, halfW);

    positions.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
    uvs.push(t, 0, t, 1);

    if (i < segments) {
      const a = i * 2;
      const b = i * 2 + 1;
      const c = (i + 1) * 2;
      const d = (i + 1) * 2 + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createFoldTab(width, depth, material) {
  const geo = new THREE.BoxGeometry(width, 0.024, depth);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.y = 0.012;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createParachuteSeed(matSeedBody, matStalk, matPappus) {
  const seedGroup = new THREE.Group();

  // Tiny tapered teardrop seed body (achene) at bottom
  const bodyGeo = new THREE.ConeGeometry(0.026, 0.095, 7);
  const body = new THREE.Mesh(bodyGeo, matSeedBody);
  body.rotation.x = Math.PI; // point downward
  body.position.y = 0.05;
  body.castShadow = true;
  body.receiveShadow = true;
  seedGroup.add(body);

  // Delicate thin stalk (beak)
  const stalkGeo = new THREE.CylinderGeometry(0.005, 0.007, 0.25, 5);
  const stalk = new THREE.Mesh(stalkGeo, matStalk);
  stalk.position.y = 0.21;
  stalk.castShadow = true;
  seedGroup.add(stalk);

  // Delicate radial paper umbrella (pappus): 6 fine paper fronds + airy crown cone
  const umbrellaGroup = new THREE.Group();
  umbrellaGroup.position.y = 0.33;
  seedGroup.add(umbrellaGroup);

  const frondGeo = new THREE.BoxGeometry(0.014, 0.135, 0.006);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = a;
    const frond = new THREE.Mesh(frondGeo, matPappus);
    frond.position.set(0.048, 0.042, 0);
    frond.rotation.z = -0.82;
    frond.castShadow = true;
    pivot.add(frond);
    umbrellaGroup.add(pivot);
  }

  const haloGeo = new THREE.ConeGeometry(0.115, 0.05, 8, 1, true);
  const halo = new THREE.Mesh(haloGeo, matPappus);
  halo.rotation.x = Math.PI;
  halo.position.y = 0.045;
  halo.castShadow = true;
  umbrellaGroup.add(halo);

  return seedGroup;
}

export function createPlate5Wind() {
  const group = new THREE.Group();
  group.name = 'Plate5_WishesOnTheWind';

  const interactiveObjects = [];

  // Twilight Golden-Hour Dusk Palette
  const matHillIndigo = createPaperMaterial('#2d3452', { roughness: 0.9 });
  const matHillPlum = createPaperMaterial('#4c3e5e', { roughness: 0.88 });
  const matHillSlate = createPaperMaterial('#5e536d', { roughness: 0.86 });
  const matHillSageDusk = createPaperMaterial('#485c54', { roughness: 0.86 });
  const matFoldTab = createPaperMaterial('#dfd3be', { roughness: 0.9 });

  const matStarGold = createPaperMaterial('#f5cf73', {
    roughness: 0.45,
    metalness: 0.25,
    emissive: '#f0b840',
    emissiveIntensity: 0.35,
  });
  const matWire = createBrassMaterial();

  const matStemDusk = createPaperMaterial('#4d6b52', { roughness: 0.84 });
  const matLeafDusk = createPaperMaterial('#435e4a', { roughness: 0.86 });
  const matReceptacle = createPaperMaterial('#7a6249', { roughness: 0.88 });

  const matSeedBody = createPaperMaterial('#6b4f37', { roughness: 0.85 });
  const matSeedStalk = createPaperMaterial('#ece2ce', { roughness: 0.82 });
  const matSeedPappus = createPaperMaterial('#fbf6ea', {
    roughness: 0.8,
    side: THREE.DoubleSide,
    emissive: '#f5e4bc',
    emissiveIntensity: 0.08,
  });

  // Pinwheel paper colors (golden-hour craft palette)
  const matPinPost = createPaperMaterial('#e8dcc4', { roughness: 0.86 });
  const matPinBlades = [
    createPaperMaterial('#c96f53', { roughness: 0.8 }), // sunset terracotta
    createPaperMaterial('#e8b954', { roughness: 0.78 }), // golden ochre
    createPaperMaterial('#f5ebd6', { roughness: 0.82 }), // warm cream
    createPaperMaterial('#5b7c82', { roughness: 0.82 }), // dusk teal
  ];
  const matBrassInteractive = createBrassMaterial();

  // =========================================================================
  // 1. LAYERED TWILIGHT ROLLING PAPER HILLS & STARRY WIRE BACKDROP
  // =========================================================================
  const hillsGroup = new THREE.Group();
  group.add(hillsGroup);

  const farHillShape = makeRollingHillShape(7.2, [
    [-2.8, 1.55],
    [-1.4, 2.05],
    [0.2, 1.48],
    [1.7, 1.92],
    [3.6, 1.1],
  ]);
  const farHill = createPaperCutout(farHillShape, 0.045, matHillIndigo, true);
  farHill.position.set(0, 0.01, -1.85);
  hillsGroup.add(farHill);

  const plumHillShape = makeRollingHillShape(7.0, [
    [-2.7, 1.25],
    [-1.0, 1.48],
    [0.8, 1.12],
    [2.3, 1.42],
    [3.5, 0.72],
  ]);
  const plumHill = createPaperCutout(plumHillShape, 0.045, matHillPlum, true);
  plumHill.position.set(0, 0.01, -1.18);
  hillsGroup.add(plumHill);

  const slateHillShape = makeRollingHillShape(6.6, [
    [-2.4, 0.78],
    [-0.7, 0.96],
    [1.0, 0.82],
    [2.5, 0.92],
    [3.3, 0.46],
  ]);
  const slateHill = createPaperCutout(slateHillShape, 0.045, matHillSlate, true);
  slateHill.position.set(0, 0.01, -0.45);
  hillsGroup.add(slateHill);

  const frontHillShape = makeRollingHillShape(6.4, [
    [-2.3, 0.42],
    [-0.8, 0.32],
    [0.9, 0.45],
    [2.4, 0.36],
    [3.2, 0.18],
  ]);
  const frontHill = createPaperCutout(frontHillShape, 0.04, matHillSageDusk, true);
  frontHill.position.set(0, 0.01, 1.15);
  hillsGroup.add(frontHill);

  // Fold tabs on open page + corner brass brads
  for (const [tx, tz] of [[-2.6, -1.72], [2.6, -1.72], [-1.9, 1.25], [2.0, 1.25]]) {
    const tab = createFoldTab(0.42, 0.22, matFoldTab);
    tab.position.set(tx, 0.012, tz);
    hillsGroup.add(tab);
  }
  for (const [bx, bz] of [[-1.9, 1.25], [2.0, 1.25]]) {
    const brad = createBrassBrad(0.055);
    brad.position.set(bx, 0.03, bz);
    hillsGroup.add(brad);
  }

  // Tiny golden paper stars & crescent moon on thin brass wires in the twilight sky
  const stars = [];
  const starConfigs = [
    { x: -2.85, y: 2.75, z: -1.72, r: 0.11, pts: 4, phase: 0.3 },
    { x: -2.1, y: 3.25, z: -1.68, r: 0.13, pts: 5, phase: 1.1 },
    { x: -1.25, y: 2.88, z: -1.75, r: 0.095, pts: 4, phase: 2.0 },
    { x: -0.35, y: 3.42, z: -1.78, r: 0.125, pts: 5, phase: 2.8 },
    { x: 0.55, y: 2.95, z: -1.70, r: 0.10, pts: 4, phase: 3.6 },
    { x: 1.45, y: 3.35, z: -1.74, r: 0.12, pts: 5, phase: 4.5 },
    { x: 2.35, y: 2.82, z: -1.68, r: 0.105, pts: 4, phase: 5.2 },
    { x: 3.05, y: 2.55, z: -1.72, r: 0.09, pts: 4, phase: 0.9 },
  ];

  for (const sc of starConfigs) {
    const starPivot = new THREE.Group();
    starPivot.position.set(sc.x, 1.25, sc.z);

    const wireLen = sc.y - 1.25;
    const wire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, wireLen, 6),
      matWire
    );
    wire.position.y = wireLen * 0.5;
    starPivot.add(wire);

    const sMat = matStarGold.clone();
    const sShape = makePaperStarShape(sc.pts, sc.r, sc.r * 0.42);
    const starMesh = createPaperCutout(sShape, 0.022, sMat, true);
    starMesh.position.y = wireLen;
    starPivot.add(starMesh);

    hillsGroup.add(starPivot);
    stars.push({ pivot: starPivot, mesh: starMesh, mat: sMat, phase: sc.phase });
  }

  // Delicate paper crescent moon on a thin brass wire
  const moonPivot = new THREE.Group();
  moonPivot.position.set(-2.45, 1.45, -1.62);
  const moonWire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.01, 1.72, 6),
    matWire
  );
  moonWire.position.y = 0.86;
  moonPivot.add(moonWire);
  const moonMesh = createPaperCutout(makeCrescentMoonShape(0.24), 0.028, matStarGold, true);
  moonMesh.position.y = 1.75;
  moonMesh.rotation.z = 0.25;
  moonPivot.add(moonMesh);
  hillsGroup.add(moonPivot);

  // =========================================================================
  // 2. DELICATE WHITE PAPER DANDELION PUFFBALL (left-center)
  // =========================================================================
  const puffballRoot = new THREE.Group();
  puffballRoot.position.set(-1.12, 0.02, 0.05);
  group.add(puffballRoot);

  // Base serrated dusk-sage leaves
  const leafShape = makeSerratedLeafShape(0.96, 0.26);
  const leafAngles = [-2.3, -1.1, 0.3, 1.65, 2.7];
  for (let i = 0; i < leafAngles.length; i++) {
    const lp = new THREE.Group();
    lp.rotation.y = leafAngles[i];
    const lm = createPaperCutout(leafShape, 0.03, matLeafDusk, true);
    lm.rotation.x = 0.72 + (i % 2) * 0.08;
    lp.add(lm);
    puffballRoot.add(lp);
  }

  const puffSwayGroup = new THREE.Group();
  puffballRoot.add(puffSwayGroup);

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.03, 0),
    new THREE.Vector3(-0.06, 0.72, 0.02),
    new THREE.Vector3(0.04, 1.42, 0.05),
    new THREE.Vector3(0.12, 1.98, 0.08),
  ]);
  const stemMesh = new THREE.Mesh(
    new THREE.TubeGeometry(stemCurve, 22, 0.062, 10, false),
    matStemDusk
  );
  stemMesh.castShadow = true;
  stemMesh.receiveShadow = true;
  puffSwayGroup.add(stemMesh);

  // Puffball head group at top of stem
  const puffHead = new THREE.Group();
  puffHead.position.set(0.12, 2.02, 0.08);
  puffSwayGroup.add(puffHead);

  // Reflexed (folded-down) sepals under the seed receptacle
  const sepalShape = new THREE.Shape();
  sepalShape.moveTo(-0.055, 0);
  sepalShape.lineTo(0, 0.28);
  sepalShape.lineTo(0.055, 0);
  sepalShape.closePath();

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sp = new THREE.Group();
    sp.rotation.y = a;
    const sepal = createPaperCutout(sepalShape, 0.02, matStemDusk, false);
    sepal.position.set(0, -0.04, 0.08);
    sepal.rotation.x = 2.45; // folded back downward like a mature dandelion clock
    sp.add(sepal);
    puffHead.add(sp);
  }

  // Central seed receptacle dome
  const receptacle = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 16, 12),
    matReceptacle
  );
  receptacle.castShadow = true;
  receptacle.receiveShadow = true;
  puffHead.add(receptacle);

  // Populate 26 radial parachute seeds (10 stay anchored, 16 detach on the wind!)
  const totalSeeds = 26;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const floatingSeeds = [];
  const anchoredSeeds = [];

  // Container in world/plate coordinates for detached flying seeds
  const skySeedsGroup = new THREE.Group();
  group.add(skySeedsGroup);

  const puffWorldOrigin = new THREE.Vector3(-1.0, 2.04, 0.13);

  for (let i = 0; i < totalSeeds; i++) {
    const yNorm = 1 - (i / (totalSeeds - 1)) * 1.72; // sphere except bottom stem attach
    const rAtY = Math.sqrt(Math.max(0.001, 1 - yNorm * yNorm));
    const theta = goldenAngle * i;
    const dir = new THREE.Vector3(
      Math.cos(theta) * rAtY,
      yNorm,
      Math.sin(theta) * rAtY
    ).normalize();

    const seedMesh = createParachuteSeed(matSeedBody, matSeedStalk, matSeedPappus);
    const homePosLocal = dir.clone().multiplyScalar(0.15);
    const homeQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

    // Choose 16 seeds (biased toward upper/front/right) to detach gracefully
    const isDetachable = floatingSeeds.length < 16 && (i % 3 !== 2 || yNorm > 0.25);

    if (isDetachable) {
      const idx = floatingSeeds.length;
      const worldHome = puffWorldOrigin.clone().add(homePosLocal);
      seedMesh.position.copy(worldHome);
      seedMesh.quaternion.copy(homeQuat);
      skySeedsGroup.add(seedMesh);

      floatingSeeds.push({
        mesh: seedMesh,
        homePos: worldHome.clone(),
        homeQuat: homeQuat.clone(),
        dir: dir.clone(),
        delay: 0.22 + idx * 0.14,
        driftSpeedX: 0.42 + (idx % 5) * 0.12,
        driftSpeedY: 0.48 + (idx % 4) * 0.13,
        driftSpeedZ: -0.18 + (idx % 3) * 0.14,
        swayFreq: 1.5 + (idx % 4) * 0.35,
        swayAmp: 0.22 + (idx % 3) * 0.08,
        spinSpeed: 1.1 + (idx % 5) * 0.32,
        phase: idx * 0.85,
        cycleDuration: 6.8 + (idx % 4) * 1.1,
      });
    } else {
      seedMesh.position.copy(homePosLocal);
      seedMesh.quaternion.copy(homeQuat);
      puffHead.add(seedMesh);
      anchoredSeeds.push({
        mesh: seedMesh,
        baseQuat: homeQuat.clone(),
        phase: i * 0.7,
      });
    }
  }

  // =========================================================================
  // 3. FOLDED BRASS-PINNED PAPER PINWHEEL (right-center)
  // =========================================================================
  const pinwheelRoot = new THREE.Group();
  pinwheelRoot.position.set(1.52, 0.02, 0.38);
  pinwheelRoot.rotation.y = -0.22;
  group.add(pinwheelRoot);

  // Folded cardstock post with triangular prop tab
  const postShape = new THREE.Shape();
  postShape.moveTo(-0.095, 0);
  postShape.lineTo(-0.072, 1.78);
  postShape.lineTo(0.072, 1.78);
  postShape.lineTo(0.095, 0);
  postShape.closePath();

  const postMesh = createPaperCutout(postShape, 0.055, matPinPost, true);
  pinwheelRoot.add(postMesh);

  // Folded triangular side prop tab + base fold tab pinned with brass brads
  const propShape = new THREE.Shape();
  propShape.moveTo(0, 0);
  propShape.lineTo(0.42, 0);
  propShape.lineTo(0.06, 0.52);
  propShape.lineTo(0, 0.52);
  propShape.closePath();
  const propMesh = createPaperCutout(propShape, 0.032, matPinPost, true);
  propMesh.position.set(0.06, 0, -0.02);
  propMesh.rotation.y = -0.35;
  pinwheelRoot.add(propMesh);

  const postBaseTab = createFoldTab(0.48, 0.34, matFoldTab);
  postBaseTab.position.set(0.05, 0.012, 0.06);
  pinwheelRoot.add(postBaseTab);

  for (const bx of [-0.12, 0.2]) {
    const brad = createBrassBrad(0.055);
    brad.position.set(bx, 0.03, 0.14);
    pinwheelRoot.add(brad);
  }

  // Pinwheel rotor group mounted near top of cardstock post
  const pinwheelRotor = new THREE.Group();
  pinwheelRotor.position.set(0, 1.62, 0.12);
  pinwheelRoot.add(pinwheelRotor);

  // Build 4 folded origami-style paper pinwheel vanes
  const vaneBackShape = new THREE.Shape();
  vaneBackShape.moveTo(0, 0);
  vaneBackShape.lineTo(0.56, 0.06);
  vaneBackShape.lineTo(0.52, 0.56);
  vaneBackShape.lineTo(0.06, 0.32);
  vaneBackShape.closePath();

  const vaneFoldShape = new THREE.Shape();
  vaneFoldShape.moveTo(0, 0);
  vaneFoldShape.lineTo(0.52, 0.56);
  vaneFoldShape.lineTo(0.12, 0.52);
  vaneFoldShape.quadraticCurveTo(0.02, 0.25, 0, 0);
  vaneFoldShape.closePath();

  for (let i = 0; i < 4; i++) {
    const bladeHolder = new THREE.Group();
    bladeHolder.rotation.z = (i * Math.PI) / 2;

    const bMat = matPinBlades[i];
    const backVane = createPaperCutout(vaneBackShape, 0.022, bMat, true);
    backVane.rotation.y = -0.14;
    bladeHolder.add(backVane);

    // Curled folded front corner pinned back to the central brass hub
    const foldVane = createPaperCutout(vaneFoldShape, 0.022, bMat, true);
    foldVane.position.set(0.02, 0.02, 0.075);
    foldVane.rotation.set(0.28, -0.34, 0.05);
    bladeHolder.add(foldVane);

    pinwheelRotor.add(bladeHolder);
    interactiveObjects.push(backVane, foldVane);
  }

  // Gleaming antique brass central hub, decorative washer ring, and pin brad
  const brassWasher = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.024, 10, 24),
    matBrassInteractive
  );
  brassWasher.position.z = 0.135;
  brassWasher.castShadow = true;
  pinwheelRotor.add(brassWasher);

  const brassHubPin = createBrassBrad(0.115);
  brassHubPin.material = matBrassInteractive;
  brassHubPin.position.z = 0.14;
  brassHubPin.rotation.x = Math.PI * 0.5;
  brassHubPin.name = 'BrassPinwheelPin';
  pinwheelRotor.add(brassHubPin);

  // Generous invisible hit-target around pinwheel so it's effortless to click
  const pinwheelHitbox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 0.35, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  pinwheelHitbox.rotation.x = Math.PI * 0.5;
  pinwheelHitbox.position.z = 0.12;
  pinwheelHitbox.name = 'PinwheelHitbox';
  pinwheelRotor.add(pinwheelHitbox);

  interactiveObjects.push(brassWasher, brassHubPin, pinwheelHitbox);

  // =========================================================================
  // 4. TRANSLUCENT CREAM-GOLD PAPER WIND RIBBONS / SWIRLS
  // =========================================================================
  const windSwirls = [];
  const swirlCurves = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.55, 1.58, 0.52),
      new THREE.Vector3(0.45, 1.78, 0.42),
      new THREE.Vector3(-0.75, 2.08, 0.25),
      new THREE.Vector3(-1.45, 2.55, 0.05),
      new THREE.Vector3(-0.65, 3.25, -0.35),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.42, 1.85, 0.48),
      new THREE.Vector3(0.25, 2.18, 0.35),
      new THREE.Vector3(-0.92, 2.38, 0.18),
      new THREE.Vector3(-0.15, 2.95, -0.15),
      new THREE.Vector3(1.15, 3.65, -0.45),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.65, 1.32, 0.46),
      new THREE.Vector3(0.55, 1.45, 0.36),
      new THREE.Vector3(-0.85, 1.72, 0.22),
      new THREE.Vector3(-1.68, 2.25, -0.12),
      new THREE.Vector3(-0.95, 2.98, -0.42),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.2, 1.72, 0.55),
      new THREE.Vector3(-0.2, 2.05, 0.38),
      new THREE.Vector3(-1.2, 2.48, 0.15),
      new THREE.Vector3(0.15, 3.18, -0.22),
      new THREE.Vector3(1.65, 3.85, -0.52),
    ]),
  ];

  for (let i = 0; i < swirlCurves.length; i++) {
    const wMat = createPaperMaterial('#fae8b8', {
      roughness: 0.45,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      emissive: '#f5d27a',
      emissiveIntensity: 0.3,
    });
    const wGeo = buildWindRibbonGeometry(swirlCurves[i], 38, 0.068);
    const wMesh = new THREE.Mesh(wGeo, wMat);
    wMesh.visible = false;
    group.add(wMesh);

    windSwirls.push({
      mesh: wMesh,
      mat: wMat,
      delay: i * 0.18,
      duration: 2.2,
    });
  }

  // =========================================================================
  // ANIMATION STATE & CONTRACT METHODS
  // =========================================================================
  let triggered = false;
  let triggerTime = 0;
  let gustAge = 999;
  let spinVelocity = 0.22; // very gentle idle twilight breeze
  let hoverTarget = 0;
  let hoverAmount = 0;

  function isTriggered() {
    return triggered;
  }

  function trigger() {
    gustAge = 0;
    spinVelocity = Math.max(spinVelocity, 11.8);
    if (!triggered) {
      triggered = true;
      triggerTime = 0;
      return true;
    }
    return false;
  }

  function setHover(isHovered) {
    hoverTarget = isHovered ? 1 : 0;
  }

  function reset() {
    triggered = false;
    triggerTime = 0;
    gustAge = 999;
    spinVelocity = 0.22;
    hoverTarget = 0;
    hoverAmount = 0;

    pinwheelRotor.rotation.z = 0;
    pinwheelRotor.scale.setScalar(1);
    matBrassInteractive.emissive.set('#3a2608');
    matBrassInteractive.emissiveIntensity = 0.15;

    for (const s of floatingSeeds) {
      s.mesh.position.copy(s.homePos);
      s.mesh.quaternion.copy(s.homeQuat);
      s.mesh.scale.setScalar(1);
      s.mesh.visible = true;
    }

    for (const w of windSwirls) {
      w.mesh.visible = false;
      w.mat.opacity = 0;
    }
  }

  function update(dt, elapsed) {
    const safeDt = Math.min(dt, 0.05);

    // Smooth hover highlight on brass pinwheel
    hoverAmount += (hoverTarget - hoverAmount) * Math.min(1, safeDt * 10);
    pinwheelRotor.scale.setScalar(1 + hoverAmount * 0.08);
    matBrassInteractive.emissive.set('#e0ad48');
    matBrassInteractive.emissiveIntensity = 0.15 + hoverAmount * 0.48;

    // Gentle twilight twinkle & wire sway on golden stars and crescent moon
    for (const st of stars) {
      st.pivot.rotation.z = Math.sin(elapsed * 0.9 + st.phase) * 0.035;
      st.mesh.rotation.y = Math.sin(elapsed * 1.4 + st.phase) * 0.22;
      st.mat.emissiveIntensity = 0.28 + 0.25 * (0.5 + 0.5 * Math.sin(elapsed * 2.6 + st.phase));
    }
    moonPivot.rotation.z = Math.sin(elapsed * 0.65) * 0.025;

    // Pinwheel spin physics with smooth momentum
    const targetIdleSpin = triggered ? 1.55 : 0.22;
    spinVelocity += (targetIdleSpin - spinVelocity) * Math.min(1, safeDt * 0.62);
    pinwheelRotor.rotation.z -= spinVelocity * safeDt;

    // Gust breeze sway on dandelion stem and remaining anchored seeds
    const gustStrength = gustAge < 3.0 ? Math.sin(clamp01(gustAge / 3.0) * Math.PI) : 0;
    puffSwayGroup.rotation.z = Math.sin(elapsed * 1.3) * 0.025 + gustStrength * 0.14;
    puffSwayGroup.rotation.x = Math.cos(elapsed * 0.95) * 0.015;

    for (const a of anchoredSeeds) {
      const wobble = (0.04 + gustStrength * 0.16) * Math.sin(elapsed * 3.5 + a.phase);
      a.mesh.quaternion.copy(a.baseQuat);
      a.mesh.rotateZ(wobble);
    }

    // Wind ribbons sweeping across the plate
    if (gustAge < 4.0) {
      gustAge += safeDt;
      for (const w of windSwirls) {
        const localT = (gustAge - w.delay) / w.duration;
        if (localT > 0 && localT < 1) {
          w.mesh.visible = true;
          const env = Math.sin(localT * Math.PI);
          w.mat.opacity = env * 0.52;
          w.mesh.position.x = (0.5 - localT) * 0.65;
          w.mesh.position.y = localT * 0.35 + Math.sin(localT * Math.PI * 2) * 0.08;
        } else {
          w.mesh.visible = false;
          w.mat.opacity = 0;
        }
      }
    }

    if (!triggered) {
      // Subtle living breath on un-detached seeds (matching stem sway)
      for (const s of floatingSeeds) {
        s.mesh.position.copy(s.homePos);
        s.mesh.position.x -= Math.sin(elapsed * 1.3) * 0.05;
      }
      return;
    }

    triggerTime += safeDt;

    // Animate the 16 detached miniature 3D paper parachute seeds floating upward into the starry sky
    for (const s of floatingSeeds) {
      const activeTime = triggerTime - s.delay;
      if (activeTime <= 0) {
        // Still clinging briefly, trembling before liftoff
        const tremble = Math.sin(elapsed * 18 + s.phase) * 0.012;
        s.mesh.position.copy(s.homePos);
        s.mesh.position.x += tremble;
        continue;
      }

      // Smooth looping drift cycle: liftoff -> graceful floating/twirling -> high starry sky -> soft recycle
      const cycleProgress = (activeTime % s.cycleDuration) / s.cycleDuration;
      const tFlight = activeTime < s.cycleDuration ? activeTime : cycleProgress * s.cycleDuration;
      const u = clamp01(tFlight / s.cycleDuration);

      // Gentle upward & rightward twilight breeze arc up to y ~ 4.2 - 5.3
      const liftY = easeOutCubic(Math.min(1, u * 1.15)) * (2.4 + s.driftSpeedY * 1.9);
      const driftX = u * (2.2 + s.driftSpeedX * 2.4) + Math.sin(tFlight * s.swayFreq + s.phase) * s.swayAmp;
      const driftZ = u * (s.driftSpeedZ * 2.8) + Math.cos(tFlight * s.swayFreq * 0.8 + s.phase) * (s.swayAmp * 0.65);

      // Extra upward swirl boost whenever user clicks pinwheel again
      const extraLift = gustStrength * 0.25;

      s.mesh.position.set(
        s.homePos.x + driftX - 0.15 * Math.sin(u * Math.PI),
        s.homePos.y + liftY + extraLift,
        s.homePos.z + driftZ
      );

      // Orient upright with graceful swaying tilt and gentle twirl around vertical axis
      const uprightQuat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(
          Math.cos(tFlight * s.swayFreq + s.phase) * 0.22,
          tFlight * s.spinSpeed + s.phase,
          Math.sin(tFlight * s.swayFreq + s.phase) * 0.26
        )
      );
      const blendToUpright = clamp01(tFlight / 0.75);
      s.mesh.quaternion.copy(s.homeQuat).slerp(uprightQuat, blendToUpright);

      // Soft scale-in on loop respawn and soft fade-out at top of sky
      let sc = 1.0;
      if (activeTime >= s.cycleDuration && u < 0.12) {
        sc = u / 0.12;
      } else if (u > 0.85) {
        sc = (1 - u) / 0.15;
      }
      s.mesh.scale.setScalar(Math.max(0.001, sc));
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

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

function createMeadowRidgeShape(width, peakH, blades = 11) {
  const s = new THREE.Shape();
  s.moveTo(-width * 0.5, 0);
  const step = width / blades;
  for (let i = 0; i < blades; i++) {
    const x0 = -width * 0.5 + i * step;
    const xMid = x0 + step * 0.5;
    const x1 = x0 + step;
    const norm = 1 - Math.pow((xMid / (width * 0.52)), 2);
    const h = peakH * (0.45 + 0.55 * Math.max(0, norm)) * (i % 2 === 0 ? 1.05 : 0.82);
    s.lineTo(xMid, h);
    s.lineTo(x1, h * 0.34);
  }
  s.lineTo(width * 0.5, 0);
  s.closePath();
  return s;
}

function createSerratedDandelionLeaf(length = 1.45, maxW = 0.34) {
  // Classic toothy dandelion leaf pointing along +x (so it hinges nicely at x = 0)
  const s = new THREE.Shape();
  s.moveTo(0, -0.045);

  const teeth = 4;
  // Upper serrated edge
  for (let i = 0; i < teeth; i++) {
    const t0 = (i + 0.2) / (teeth + 0.5);
    const tPeak = (i + 0.72) / (teeth + 0.5);
    const tNext = (i + 0.95) / (teeth + 0.5);
    const env = Math.sin(tPeak * Math.PI * 0.88);
    s.lineTo(length * t0, maxW * 0.36 * env);
    s.lineTo(length * tPeak, maxW * env);
    s.lineTo(length * tNext, maxW * 0.42 * env);
  }

  // Rounded tip
  s.quadraticCurveTo(length * 1.04, 0, length * 0.92, -maxW * 0.38);

  // Lower serrated edge returning to base
  for (let i = teeth - 1; i >= 0; i--) {
    const tPeak = (i + 0.72) / (teeth + 0.5);
    const t0 = (i + 0.2) / (teeth + 0.5);
    const env = Math.sin(tPeak * Math.PI * 0.88);
    s.lineTo(length * tPeak, -maxW * env);
    s.lineTo(length * t0, -maxW * 0.36 * env);
  }

  s.lineTo(0, -0.045);
  s.closePath();
  return s;
}

function createSepalShape(width, height) {
  const s = new THREE.Shape();
  s.moveTo(-width * 0.5, 0);
  s.quadraticCurveTo(-width * 0.55, height * 0.55, 0, height);
  s.quadraticCurveTo(width * 0.55, height * 0.55, width * 0.5, 0);
  s.closePath();
  return s;
}

export function createPlate3Stem() {
  const group = new THREE.Group();
  group.name = 'Plate3_TheTallGreenStem';

  // --- Materials ---
  const creamMat = createPaperMaterial('#fbf5e8', { washColor: '#efe1c7' });
  const grassDarkMat = createPaperMaterial('#3f5e48', { washColor: '#2e4836' });
  const grassMidMat = createPaperMaterial('#5c7d66', { washColor: '#486752' });
  const grassLightMat = createPaperMaterial('#7a9e70', { washColor: '#618358' });
  const leafHingedMat = createPaperMaterial('#6b9460', { washColor: '#547b4b' });
  const stemMat = createPaperMaterial('#689157', { washColor: '#517642' });
  const stemInnerMat = createPaperMaterial('#3b5934', { washColor: '#2b4225' });
  const budGoldMat = createPaperMaterial('#e8be5a', { washColor: '#d9a43d' });

  const ladybugRedMat = createPaperMaterial('#b83c32', { washColor: '#962c24' });
  const espressoMat = createPaperMaterial('#2e241b', { washColor: '#1d1610' });

  const dewdropMat = new THREE.MeshStandardMaterial({
    color: '#d9f2fa',
    roughness: 0.12,
    metalness: 0.12,
    transparent: true,
    opacity: 0.9,
    emissive: '#6cb8d4',
    emissiveIntensity: 0.15,
  });

  const brassStaticMat = createBrassMaterial();
  const brassInteractiveMat = createBrassMaterial({
    emissive: '#3d2808',
    emissiveIntensity: 0.08,
  });

  // --- Dewy Meadow Grass Cutout Base ---
  const baseMatShape = new THREE.Shape();
  baseMatShape.absellipse(0, 0, 2.85, 1.35, 0, Math.PI * 2, false, 0);
  const baseMat = createPaperCutout(baseMatShape, 0.024, creamMat, false);
  baseMat.rotation.x = -Math.PI / 2;
  baseMat.position.set(0, 0.016, 0.1);
  baseMat.castShadow = false;
  baseMat.receiveShadow = true;
  group.add(baseMat);

  const ridgeBack = createPaperCutout(createMeadowRidgeShape(4.8, 0.82, 13), 0.04, grassDarkMat, true);
  ridgeBack.position.set(0, 0.02, -0.82);
  group.add(ridgeBack);

  const ridgeMid = createPaperCutout(createMeadowRidgeShape(4.2, 0.62, 11), 0.04, grassMidMat, true);
  ridgeMid.position.set(-0.1, 0.02, -0.32);
  group.add(ridgeMid);

  const ridgeFrontLeft = createPaperCutout(createMeadowRidgeShape(2.1, 0.45, 7), 0.036, grassLightMat, true);
  ridgeFrontLeft.position.set(-1.35, 0.02, 0.56);
  ridgeFrontLeft.rotation.y = 0.12;
  group.add(ridgeFrontLeft);

  const ridgeFrontRight = createPaperCutout(createMeadowRidgeShape(1.9, 0.38, 6), 0.036, grassLightMat, true);
  ridgeFrontRight.position.set(1.55, 0.02, 0.72);
  ridgeFrontRight.rotation.y = -0.14;
  group.add(ridgeFrontRight);

  // Fold tabs anchoring the meadow ridges
  const tabL = createFoldTab(0.5, 0.3, creamMat, true);
  tabL.position.set(-2.35, 0.015, 0.42);
  group.add(tabL);

  const tabR = createFoldTab(0.5, 0.3, creamMat, true);
  tabR.position.set(2.3, 0.015, 0.45);
  group.add(tabR);

  // --- Flanking Serrated Paper Dandelion Leaves ---
  const leftLeaf1 = createPaperCutout(createSerratedDandelionLeaf(1.55, 0.34), 0.038, grassMidMat, true);
  leftLeaf1.position.set(-0.08, 0.26, 0.12);
  leftLeaf1.rotation.set(0.18, Math.PI - 0.25, 0.32);
  group.add(leftLeaf1);

  const leftLeaf2 = createPaperCutout(createSerratedDandelionLeaf(1.32, 0.28), 0.036, grassLightMat, true);
  leftLeaf2.position.set(-0.05, 0.18, 0.34);
  leftLeaf2.rotation.set(0.26, Math.PI + 0.15, 0.18);
  group.add(leftLeaf2);

  const backRightLeaf = createPaperCutout(createSerratedDandelionLeaf(1.38, 0.3), 0.036, grassDarkMat, true);
  backRightLeaf.position.set(0.08, 0.24, -0.1);
  backRightLeaf.rotation.set(-0.18, 0.32, 0.42);
  group.add(backRightLeaf);

  // --- Tall Hollow Green Pop-Up Stem (Center x = 0) ---
  const stemRoot = new THREE.Group();
  stemRoot.position.set(0, 0.06, 0.08);
  group.add(stemRoot);

  // Base folded paper collar around stem
  const collarGeo = new THREE.CylinderGeometry(0.15, 0.22, 0.16, 14);
  const collarMesh = enableShadows(new THREE.Mesh(collarGeo, grassMidMat));
  collarMesh.position.y = 0.08;
  stemRoot.add(collarMesh);

  // Hollow stem cylinder (scales taller on trigger)
  const stemScaleGroup = new THREE.Group();
  stemRoot.add(stemScaleGroup);

  const STEM_BASE_H = 1.48;
  const stemOuterGeo = new THREE.CylinderGeometry(0.072, 0.102, STEM_BASE_H, 16, 1, true);
  stemOuterGeo.translate(0, STEM_BASE_H * 0.5, 0);
  const stemOuter = enableShadows(new THREE.Mesh(stemOuterGeo, stemMat));
  stemScaleGroup.add(stemOuter);

  const stemInnerGeo = new THREE.CylinderGeometry(0.054, 0.078, STEM_BASE_H, 14, 1, true);
  stemInnerGeo.translate(0, STEM_BASE_H * 0.5, 0);
  const stemInner = new THREE.Mesh(stemInnerGeo, stemInnerMat);
  stemInner.material.side = THREE.BackSide;
  stemScaleGroup.add(stemInner);

  // Top rim of hollow stem
  const stemRimGeo = new THREE.RingGeometry(0.054, 0.072, 16);
  const stemRim = enableShadows(new THREE.Mesh(stemRimGeo, grassLightMat));
  stemRim.rotation.x = -Math.PI / 2;
  stemRim.position.y = STEM_BASE_H;
  stemScaleGroup.add(stemRim);

  // --- Closed Layered Green Flower Bud at top of stem ---
  const budCrown = new THREE.Group();
  budCrown.position.set(0, STEM_BASE_H, 0);
  stemRoot.add(budCrown);

  // Receptacle cup
  const cupGeo = new THREE.CylinderGeometry(0.18, 0.08, 0.16, 14);
  const cupMesh = enableShadows(new THREE.Mesh(cupGeo, grassMidMat));
  cupMesh.position.y = 0.06;
  budCrown.add(cupMesh);

  // Inner peeking golden-yellow core inside the closed bud
  const goldCoreGeo = new THREE.SphereGeometry(0.14, 14, 12);
  goldCoreGeo.scale(1, 1.25, 1);
  const goldCore = enableShadows(new THREE.Mesh(goldCoreGeo, budGoldMat));
  goldCore.position.y = 0.28;
  budCrown.add(goldCore);

  // Concentric rings of pointed green sepal paper cutouts cradling the bud
  const innerSepals = [];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    pivot.position.y = 0.12;

    const sepal = createPaperCutout(createSepalShape(0.18, 0.42), 0.026, grassLightMat, true);
    sepal.position.set(0, 0, 0.11);
    sepal.rotation.x = -0.26; // tilted inward around bud
    pivot.add(sepal);
    budCrown.add(pivot);
    innerSepals.push(sepal);
  }

  const outerSepals = [];
  for (let i = 0; i < 6; i++) {
    const angle = ((i + 0.5) / 6) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    pivot.position.y = 0.1;

    const sepal = createPaperCutout(createSepalShape(0.2, 0.4), 0.028, grassMidMat, true);
    sepal.position.set(0, 0, 0.14);
    sepal.rotation.x = -0.14;
    pivot.add(sepal);
    budCrown.add(pivot);
    outerSepals.push(sepal);
  }

  budCrown.scale.setScalar(0.52);

  // --- Interactive: Hinged Dandelion Leaf + Gleaming Brass Leaf-Hinge Pin + Ladybug + Dewdrops ---
  const hingeBracketGroup = new THREE.Group();
  hingeBracketGroup.position.set(0.28, 0.46, 0.52);
  group.add(hingeBracketGroup);

  // Folded cream paper hinge post connecting leaf hinge to the page
  const postShape = new THREE.Shape();
  postShape.moveTo(-0.18, -0.44);
  postShape.lineTo(0.18, -0.44);
  postShape.lineTo(0.12, 0.12);
  postShape.lineTo(-0.12, 0.12);
  postShape.closePath();
  const hingePost = createPaperCutout(postShape, 0.04, creamMat, true);
  hingePost.position.set(0, 0, -0.05);
  hingeBracketGroup.add(hingePost);

  // Prominent gleaming brass leaf-hinge pin & washer ring
  const hingeWasherGeo = new THREE.TorusGeometry(0.145, 0.032, 12, 24);
  const hingeWasher = enableShadows(new THREE.Mesh(hingeWasherGeo, brassInteractiveMat));
  hingeWasher.position.set(0, 0, 0.055);
  hingeBracketGroup.add(hingeWasher);

  const hingePinGeo = new THREE.SphereGeometry(0.115, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const hingePin = enableShadows(new THREE.Mesh(hingePinGeo, brassInteractiveMat));
  hingePin.rotation.x = Math.PI / 2;
  hingePin.position.set(0, 0, 0.045);
  hingeBracketGroup.add(hingePin);

  // Pivoting Hinged Leaf
  const leafHingePivot = new THREE.Group();
  leafHingePivot.rotation.z = 0.24;
  hingeBracketGroup.add(leafHingePivot);

  const hingedLeafMesh = createPaperCutout(createSerratedDandelionLeaf(1.78, 0.38), 0.042, leafHingedMat, true);
  hingedLeafMesh.position.set(0, 0, -0.02);
  hingedLeafMesh.rotation.x = -0.35; // slight tilt toward camera so ladybug & dewdrops shine
  leafHingePivot.add(hingedLeafMesh);

  // --- Cute Red-and-Espresso Paper Ladybug perched on the hinged leaf ---
  const ladybugGroup = new THREE.Group();
  const LADYBUG_REST = new THREE.Vector3(0.95, 0.14, 0.08);
  ladybugGroup.position.copy(LADYBUG_REST);
  ladybugGroup.rotation.set(0.18, -0.35, -0.12);
  leafHingePivot.add(ladybugGroup);

  // Espresso body base
  const bugBaseGeo = new THREE.CylinderGeometry(0.13, 0.14, 0.045, 14);
  const bugBase = enableShadows(new THREE.Mesh(bugBaseGeo, espressoMat));
  ladybugGroup.add(bugBase);

  // Espresso head
  const bugHeadGeo = new THREE.SphereGeometry(0.085, 12, 10);
  const bugHead = enableShadows(new THREE.Mesh(bugHeadGeo, espressoMat));
  bugHead.position.set(-0.13, 0.03, 0);
  ladybugGroup.add(bugHead);

  // Tiny antennae
  const antGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6);
  const antL = enableShadows(new THREE.Mesh(antGeo, espressoMat));
  antL.position.set(-0.2, 0.08, 0.035);
  antL.rotation.set(0.25, 0, 0.7);
  ladybugGroup.add(antL);

  const antR = enableShadows(new THREE.Mesh(antGeo, espressoMat));
  antR.position.set(-0.2, 0.08, -0.035);
  antR.rotation.set(-0.25, 0, 0.7);
  ladybugGroup.add(antR);

  // Split foldable crimson wing shells (for joyful flutter!)
  function createLadybugWing(sideSign) {
    const pivot = new THREE.Group();
    pivot.position.set(-0.07, 0.045, 0);

    const wingGeo = new THREE.SphereGeometry(
      0.145,
      14,
      10,
      sideSign > 0 ? 0 : Math.PI,
      Math.PI,
      0,
      Math.PI * 0.55
    );
    wingGeo.scale(1.15, 0.82, 0.96);
    const wingMesh = enableShadows(new THREE.Mesh(wingGeo, ladybugRedMat));
    wingMesh.position.set(0.09, -0.015, 0);
    pivot.add(wingMesh);

    // Cute espresso spots on the red paper shell
    const spotGeo = new THREE.SphereGeometry(0.028, 8, 8);
    const spot1 = new THREE.Mesh(spotGeo, espressoMat);
    spot1.position.set(0.08, 0.085, sideSign * 0.068);
    pivot.add(spot1);

    const spot2 = new THREE.Mesh(spotGeo, espressoMat);
    spot2.position.set(0.17, 0.065, sideSign * 0.055);
    pivot.add(spot2);

    return pivot;
  }

  const bugWingLeft = createLadybugWing(1);
  const bugWingRight = createLadybugWing(-1);
  ladybugGroup.add(bugWingLeft);
  ladybugGroup.add(bugWingRight);

  // --- Glistening Paper/Bead Dewdrops resting on the hinged leaf ---
  const dewdropSpecs = [
    { rest: new THREE.Vector3(0.46, 0.08, 0.06), targetX: 0.25, targetZ: 0.22, delay: 0.0 },
    { rest: new THREE.Vector3(0.66, 0.02, 0.14), targetX: 0.42, targetZ: 0.34, delay: 0.06 },
    { rest: new THREE.Vector3(1.22, 0.06, 0.08), targetX: 0.65, targetZ: 0.26, delay: 0.11 },
    { rest: new THREE.Vector3(1.45, 0.02, 0.1), targetX: 0.82, targetZ: 0.32, delay: 0.16 },
    { rest: new THREE.Vector3(0.78, -0.08, 0.16), targetX: 0.32, targetZ: 0.42, delay: 0.2 },
    { rest: new THREE.Vector3(1.34, -0.06, 0.14), targetX: 0.55, targetZ: 0.4, delay: 0.25 },
  ];

  const restDewdrops = [];
  const fallingDewdrops = [];
  const dewGeo = new THREE.SphereGeometry(0.055, 12, 10);
  dewGeo.scale(1, 1.15, 0.85);

  for (const spec of dewdropSpecs) {
    const restMesh = enableShadows(new THREE.Mesh(dewGeo, dewdropMat), false, false);
    restMesh.position.copy(spec.rest);
    leafHingePivot.add(restMesh);
    restDewdrops.push(restMesh);

    const fallMesh = enableShadows(new THREE.Mesh(dewGeo, dewdropMat), false, false);
    fallMesh.visible = false;
    group.add(fallMesh);
    fallingDewdrops.push({
      mesh: fallMesh,
      startPos: new THREE.Vector3(),
      targetX: spec.targetX,
      targetZ: spec.targetZ,
      delay: spec.delay,
    });
  }

  // Generous invisible hit-target covering the brass hinge pin & hinged leaf
  const hitGeo = new THREE.BoxGeometry(2.1, 0.85, 0.8);
  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const leafHitTarget = new THREE.Mesh(hitGeo, hitMat);
  leafHitTarget.position.set(0.82, 0.08, 0.05);
  leafHingePivot.add(leafHitTarget);

  // --- State ---
  let triggered = false;
  let hovered = false;
  let hoverBlend = 0;

  let bounceTime = 0;
  let bounceActive = false;
  let stemProgress = 0;

  const interactiveObjects = [
    hingePin,
    hingeWasher,
    hingedLeafMesh,
    bugBase,
    leafHitTarget,
  ];

  function captureDewdropWorldStarts() {
    group.updateMatrixWorld(true);
    const invGroup = new THREE.Matrix4().copy(group.matrixWorld).invert();
    for (let i = 0; i < restDewdrops.length; i++) {
      const worldPos = new THREE.Vector3();
      restDewdrops[i].getWorldPosition(worldPos);
      fallingDewdrops[i].startPos.copy(worldPos).applyMatrix4(invGroup);
    }
  }

  function isTriggered() {
    return triggered;
  }

  function trigger() {
    const wasTriggered = triggered;
    triggered = true;
    captureDewdropWorldStarts();
    bounceActive = true;
    bounceTime = 0;
    return !wasTriggered;
  }

  function setHover(isHovered) {
    hovered = Boolean(isHovered);
  }

  function reset() {
    triggered = false;
    hovered = false;
    hoverBlend = 0;
    bounceActive = false;
    bounceTime = 0;
    stemProgress = 0;

    brassInteractiveMat.emissiveIntensity = 0.08;
    hingePin.scale.set(1, 1, 1);
    hingeWasher.scale.set(1, 1, 1);

    leafHingePivot.rotation.set(0, 0, 0.24);
    ladybugGroup.position.copy(LADYBUG_REST);
    ladybugGroup.rotation.set(0.18, -0.35, -0.12);
    bugWingLeft.rotation.set(0, 0, 0);
    bugWingRight.rotation.set(0, 0, 0);

    for (let i = 0; i < restDewdrops.length; i++) {
      restDewdrops[i].visible = true;
      fallingDewdrops[i].mesh.visible = false;
    }

    stemScaleGroup.scale.set(1, 1, 1);
    budCrown.position.y = STEM_BASE_H;
    budCrown.scale.setScalar(0.52);
    stemRoot.rotation.set(0, 0, 0);

    for (const s of innerSepals) s.rotation.x = -0.26;
    for (const s of outerSepals) s.rotation.x = -0.14;
  }

  function update(dt, elapsed) {
    const clampedDt = Math.min(dt, 0.05);
    const damp = 1 - Math.exp(-8 * clampedDt);

    // Hover highlight on brass leaf-hinge pin
    hoverBlend += ((hovered ? 1 : 0) - hoverBlend) * damp;
    brassInteractiveMat.emissiveIntensity = 0.08 + hoverBlend * 0.58;
    const pinScale = 1 + hoverBlend * 0.14;
    hingePin.scale.setScalar(pinScale);
    hingeWasher.scale.setScalar(pinScale);

    // Leaf spring bounce, dewdrop cascade & ladybug flutter
    if (bounceActive) {
      bounceTime += clampedDt;

      // Damped harmonic spring on leaf hinge
      const springAngle = Math.sin(bounceTime * 13.5) * Math.exp(-bounceTime * 2.4) * 0.42;
      leafHingePivot.rotation.z = 0.24 + springAngle;

      // Dewdrops shake off in glistening arcs down toward the roots
      for (let i = 0; i < fallingDewdrops.length; i++) {
        const d = fallingDewdrops[i];
        const t = (bounceTime - d.delay) / 0.82;
        if (t > 0 && t < 1) {
          restDewdrops[i].visible = false;
          d.mesh.visible = true;
          const x = THREE.MathUtils.lerp(d.startPos.x, d.targetX, t);
          const z = THREE.MathUtils.lerp(d.startPos.z, d.targetZ, t);
          const y =
            THREE.MathUtils.lerp(d.startPos.y, 0.06, t * t) +
            Math.sin(t * Math.PI) * 0.42;
          d.mesh.position.set(x, y, z);
          const s = 1 - t * 0.55;
          d.mesh.scale.setScalar(Math.max(0.15, s));
        } else if (t >= 1) {
          d.mesh.visible = false;
          restDewdrops[i].visible = false;
        }
      }

      // Ladybug flutters happily above the leaf then settles back down
      const flutterT = Math.min(1, bounceTime / 2.1);
      const lift = Math.sin(flutterT * Math.PI);
      ladybugGroup.position.set(
        LADYBUG_REST.x + Math.sin(bounceTime * 4.5) * 0.14 * lift,
        LADYBUG_REST.y + lift * 0.56,
        LADYBUG_REST.z + Math.cos(bounceTime * 3.8) * 0.1 * lift
      );
      ladybugGroup.rotation.y = -0.35 + Math.sin(bounceTime * 5) * 0.35 * lift;

      const wingSpread = lift * 0.65;
      const wingBuzz = Math.sin(bounceTime * 42) * 0.28 * lift;
      bugWingLeft.rotation.set(wingSpread + wingBuzz, 0.22 * lift, 0.25 * lift);
      bugWingRight.rotation.set(-(wingSpread + wingBuzz), -0.22 * lift, 0.25 * lift);

      if (bounceTime > 2.35) {
        bounceActive = false;
        ladybugGroup.position.copy(LADYBUG_REST);
        bugWingLeft.rotation.set(0, 0, 0);
        bugWingRight.rotation.set(0, 0, 0);
      }
    } else {
      // Gentle idle sway on hinged leaf & subtle hover tilt
      const idleSway = Math.sin(elapsed * 2.1) * 0.025 + hoverBlend * 0.05;
      leafHingePivot.rotation.z += (0.24 + idleSway - leafHingePivot.rotation.z) * damp;

      // Subtle glistening shimmer on resting dewdrops
      dewdropMat.emissiveIntensity = 0.14 + Math.sin(elapsed * 3.2) * 0.06;
    }

    // Hollow green stem springs taller & closed layered green flower bud pops up and swells
    if (triggered) {
      stemProgress = Math.min(1, stemProgress + clampedDt * 0.95);
      // Smooth elastic overshoot
      const t = stemProgress;
      const elastic =
        t === 1
          ? 1
          : 1 - Math.pow(2, -9 * t) * Math.cos(t * Math.PI * 2.5);

      const stemScaleY = 1 + elastic * 0.58;
      stemScaleGroup.scale.set(1, stemScaleY, 1);
      budCrown.position.y = STEM_BASE_H * stemScaleY;

      const budScale = 0.52 + elastic * 0.66;
      budCrown.scale.setScalar(budScale);

      // Outer sepals flare gently as bud swells, hinting at golden blossom inside
      for (const s of innerSepals) {
        s.rotation.x = -0.26 + elastic * 0.14;
      }
      for (const s of outerSepals) {
        s.rotation.x = -0.14 + elastic * 0.28;
      }

      // Gentle tall-stem breeze sway
      stemRoot.rotation.z = Math.sin(elapsed * 1.65) * 0.038 * stemProgress;
    } else {
      stemRoot.rotation.z = Math.sin(elapsed * 1.65) * 0.015;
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

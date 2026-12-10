import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STORY_PLATES } from './storyData.js';
import {
  initAudio,
  playInteractionChime,
  playPageTurn,
  playCompletionChord,
  setMuted,
  isMuted,
} from './audio.js';
import { createBookStage } from './bookStage.js';
import { createPlate1Seed } from './plates/plate1Seed.js';
import { createPlate2Light } from './plates/plate2Light.js';
import { createPlate3Stem } from './plates/plate3Stem.js';
import { createPlate4Blossom } from './plates/plate4Blossom.js';
import { createPlate5Wind } from './plates/plate5Wind.js';

// DOM Elements
const canvas = document.getElementById('scene-canvas');
const hoverTooltip = document.getElementById('hover-tooltip');
const plateTitleEl = document.getElementById('plate-title');
const plateSubtitleEl = document.getElementById('plate-subtitle');
const progressPillEl = document.getElementById('progress-pill');
const btnResetCam = document.getElementById('btn-reset-cam');
const btnSound = document.getElementById('btn-sound');
const hintPillEl = document.getElementById('hint-pill');
const hintTextEl = document.getElementById('hint-text');
const storyTextEl = document.getElementById('story-text');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const chapterDotsEl = document.getElementById('chapter-dots');

// Helpers
function toVector3(vecLike, fallback) {
  if (Array.isArray(vecLike) && vecLike.length >= 3) {
    return new THREE.Vector3(vecLike[0], vecLike[1], vecLike[2]);
  }
  if (vecLike && typeof vecLike.x === 'number') {
    return new THREE.Vector3(vecLike.x, vecLike.y, vecLike.z);
  }
  return new THREE.Vector3(fallback[0], fallback[1], fallback[2]);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBackSoft(t) {
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// Scene & Stage
const scene = new THREE.Scene();
const bookStage = createBookStage(scene);

// Camera & OrbitControls
const camera = new THREE.PerspectiveCamera(
  38,
  window.innerWidth / window.innerHeight,
  0.1,
  80
);
const initialPos = toVector3(STORY_PLATES[0]?.cameraPos, [0, 5.6, 8.2]);
const initialTarget = toVector3(STORY_PLATES[0]?.cameraTarget, [0, 0.85, 0]);
camera.position.copy(initialPos);

const controls = new OrbitControls(camera, canvas);
controls.target.copy(initialTarget);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minPolarAngle = 0.25;
controls.maxPolarAngle = Math.PI / 2 - 0.08;
controls.minAzimuthAngle = -0.95;
controls.maxAzimuthAngle = 0.95;
controls.minDistance = 5.5;
controls.maxDistance = 12.5;
controls.update();

// Plates
const plateFactories = [
  createPlate1Seed,
  createPlate2Light,
  createPlate3Stem,
  createPlate4Blossom,
  createPlate5Wind,
];

const plates = plateFactories.map((factory, idx) => {
  const plate = factory();
  plate.group.visible = idx === 0;
  plate.group.scale.y = idx === 0 ? 1 : 0.001;
  bookStage.group.add(plate.group);
  return plate;
});

// State
let activeIndex = 0;
const completedPlates = new Set();
let isHovered = false;
let completionTimer = null;

// Page-fold transition state
const foldTransition = {
  active: false,
  elapsed: 0,
  duration: 0.84,
  fromIndex: 0,
  toIndex: 0,
  direction: 1,
  fromStartScaleY: 1,
  swapped: false,
};

// Smooth camera animation state
const camAnim = {
  active: false,
  elapsed: 0,
  duration: 0.85,
  startPos: new THREE.Vector3(),
  endPos: new THREE.Vector3(),
  startTarget: new THREE.Vector3(),
  endTarget: new THREE.Vector3(),
};

function startCameraTransition(plateIndex, duration = 0.85) {
  const data = STORY_PLATES[plateIndex] || STORY_PLATES[0];
  camAnim.startPos.copy(camera.position);
  camAnim.endPos.copy(toVector3(data.cameraPos, [0, 5.6, 8.2]));
  camAnim.startTarget.copy(controls.target);
  camAnim.endTarget.copy(toVector3(data.cameraTarget, [0, 0.9, 0]));
  camAnim.elapsed = 0;
  camAnim.duration = duration;
  camAnim.active = true;
}

function resetCamera() {
  startCameraTransition(activeIndex, 0.72);
}

// Cancel camera auto-glide when the user drags manually
controls.addEventListener('start', () => {
  camAnim.active = false;
  document.body.classList.add('is-dragging');
  clearHover();
});

controls.addEventListener('end', () => {
  document.body.classList.remove('is-dragging');
});

// Chapter dots setup
const chapterDotButtons = [];
function buildChapterDots() {
  if (!chapterDotsEl) return;
  chapterDotsEl.innerHTML = '';
  STORY_PLATES.forEach((plateData, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'chapter-dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Plate ${plateData.roman}: ${plateData.title}`);
    dot.title = `Plate ${plateData.roman}: ${plateData.title}`;
    dot.addEventListener('click', () => {
      initAudio();
      goToPlate(idx);
    });
    chapterDotsEl.appendChild(dot);
    chapterDotButtons.push(dot);
  });
}

function updateHUD() {
  const data = STORY_PLATES[activeIndex];
  const isCompleted = completedPlates.has(activeIndex);
  const isDusk = data.theme === 'dusk';

  if (plateTitleEl) {
    plateTitleEl.textContent = `${data.roman}. ${data.title}`;
  }
  if (plateSubtitleEl) {
    plateSubtitleEl.textContent = data.subtitle;
  }
  if (progressPillEl) {
    progressPillEl.textContent = `✦ ${activeIndex + 1} / ${STORY_PLATES.length}`;
  }
  if (storyTextEl) {
    storyTextEl.textContent = isCompleted ? data.narrationAfter : data.narrationBefore;
  }
  if (hintPillEl) {
    hintPillEl.classList.toggle('is-complete', isCompleted);
  }
  if (hintTextEl) {
    hintTextEl.textContent = isCompleted ? data.completedText : data.hintText;
  }
  if (btnPrev) {
    btnPrev.disabled = activeIndex === 0;
  }
  if (btnNext) {
    btnNext.disabled = activeIndex === STORY_PLATES.length - 1;
  }

  chapterDotButtons.forEach((dot, idx) => {
    const isActive = idx === activeIndex;
    dot.classList.toggle('is-active', isActive);
    dot.classList.toggle('is-completed', completedPlates.has(idx));
    dot.setAttribute('aria-selected', String(isActive));
  });

  document.body.classList.toggle('dusk-theme', isDusk);
}

function updateSoundButtonUI() {
  if (!btnSound) return;
  const muted = isMuted();
  btnSound.setAttribute('aria-pressed', String(!muted));
  btnSound.classList.toggle('is-muted', muted);
}

// Clear hover state helper
function clearHover() {
  if (isHovered) {
    isHovered = false;
    const plate = plates[activeIndex];
    if (plate && typeof plate.setHover === 'function') {
      plate.setHover(false);
    }
  }
  document.body.classList.remove('is-hovering');
  if (hoverTooltip) {
    hoverTooltip.classList.remove('is-visible');
    hoverTooltip.setAttribute('aria-hidden', 'true');
  }
}

// Switch plate with tactile pop-up fold transition
function goToPlate(index, options = {}) {
  const targetIndex = Math.max(0, Math.min(STORY_PLATES.length - 1, index));
  if (targetIndex === activeIndex && !options.force) return;

  clearHover();

  const fromIndex = activeIndex;
  const direction = targetIndex >= fromIndex ? 1 : -1;

  // Cleanly interrupt any in-progress transition so no stale plate remains visible
  let fromStartScaleY = 1;
  if (foldTransition.active) {
    const curPlate = plates[fromIndex];
    fromStartScaleY =
      curPlate && curPlate.group.visible
        ? THREE.MathUtils.clamp(curPlate.group.scale.y, 0.001, 1)
        : 0.001;
    plates.forEach((p, idx) => {
      if (idx !== fromIndex) {
        p.group.visible = false;
        p.group.scale.y = 0.001;
        p.group.rotation.x = 0;
      }
    });
    bookStage.setPageFoldProgress(0, direction);
  }

  activeIndex = targetIndex;

  foldTransition.active = true;
  foldTransition.elapsed = 0;
  foldTransition.fromIndex = fromIndex;
  foldTransition.toIndex = targetIndex;
  foldTransition.direction = direction;
  foldTransition.fromStartScaleY = fromStartScaleY;
  foldTransition.swapped = false;

  if (!options.silent) {
    playPageTurn();
  }

  updateHUD();
  startCameraTransition(targetIndex, 0.9);
}

// Trigger active plate interaction
function triggerActivePlate() {
  initAudio();
  const plate = plates[activeIndex];
  if (!plate || typeof plate.trigger !== 'function') return false;

  const firstTrigger = plate.trigger();
  playInteractionChime(activeIndex);

  const newlyCompleted = !completedPlates.has(activeIndex) || firstTrigger;
  if (newlyCompleted && !completedPlates.has(activeIndex)) {
    completedPlates.add(activeIndex);
    updateHUD();

    if (completionTimer) clearTimeout(completionTimer);
    completionTimer = setTimeout(() => {
      playCompletionChord();
    }, 360);
  }
  return true;
}

// Raycasting
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let pointerDownX = 0;
let pointerDownY = 0;
let pointerIsDown = false;

function getInteractiveHits(clientX, clientY) {
  if (foldTransition.active) return [];
  const plate = plates[activeIndex];
  if (!plate || !plate.interactiveObjects || plate.interactiveObjects.length === 0) {
    return [];
  }

  const rect = canvas.getBoundingClientRect();
  pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointerNDC, camera);
  return raycaster.intersectObjects(plate.interactiveObjects, true);
}

function positionTooltip(clientX, clientY) {
  if (!hoverTooltip) return;
  const pad = 90;
  const clampedX = Math.max(pad, Math.min(window.innerWidth - pad, clientX));
  const clampedY = Math.max(48, Math.min(window.innerHeight - 24, clientY));
  hoverTooltip.style.left = `${clampedX}px`;
  hoverTooltip.style.top = `${clampedY}px`;
}

canvas.addEventListener('pointerdown', (e) => {
  initAudio();
  pointerIsDown = true;
  pointerDownX = e.clientX;
  pointerDownY = e.clientY;
});

canvas.addEventListener('pointermove', (e) => {
  if (pointerIsDown) {
    const dist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    if (dist > 6) {
      clearHover();
      return;
    }
  }

  const hits = getInteractiveHits(e.clientX, e.clientY);
  if (hits.length > 0) {
    if (!isHovered) {
      isHovered = true;
      plates[activeIndex].setHover?.(true);
      document.body.classList.add('is-hovering');
    }
    if (hoverTooltip) {
      const data = STORY_PLATES[activeIndex];
      hoverTooltip.textContent = data.tooltip;
      positionTooltip(e.clientX, e.clientY);
      hoverTooltip.classList.add('is-visible');
      hoverTooltip.setAttribute('aria-hidden', 'false');
    }
  } else {
    clearHover();
  }
});

canvas.addEventListener('pointerup', (e) => {
  if (!pointerIsDown) return;
  pointerIsDown = false;

  const dragDist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
  if (dragDist > 6) return;

  const hits = getInteractiveHits(e.clientX, e.clientY);
  if (hits.length > 0) {
    triggerActivePlate();
  }
});

canvas.addEventListener('pointerleave', () => {
  pointerIsDown = false;
  clearHover();
});

// HUD Button Listeners
if (btnPrev) {
  btnPrev.addEventListener('click', () => {
    initAudio();
    if (activeIndex > 0) goToPlate(activeIndex - 1);
  });
}

if (btnNext) {
  btnNext.addEventListener('click', () => {
    initAudio();
    if (activeIndex < STORY_PLATES.length - 1) goToPlate(activeIndex + 1);
  });
}

if (btnResetCam) {
  btnResetCam.addEventListener('click', () => {
    initAudio();
    resetCamera();
  });
}

if (btnSound) {
  btnSound.addEventListener('click', () => {
    initAudio();
    setMuted(!isMuted());
    updateSoundButtonUI();
  });
}

// Keyboard Shortcuts
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  if (e.key === 'ArrowRight') {
    if (activeIndex < STORY_PLATES.length - 1) {
      initAudio();
      goToPlate(activeIndex + 1);
    }
  } else if (e.key === 'ArrowLeft') {
    if (activeIndex > 0) {
      initAudio();
      goToPlate(activeIndex - 1);
    }
  } else if (e.key === 'r' || e.key === 'R') {
    resetCamera();
  }
});

// Resize
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
});

// Initialize UI
buildChapterDots();
updateHUD();
updateSoundButtonUI();

// Expose verification / inspection handle
window.__storybook = {
  goToPlate: (idx) => goToPlate(idx),
  triggerActivePlate: () => triggerActivePlate(),
  resetCamera: () => resetCamera(),
  getState: () => ({
    activeIndex,
    activePlateId: STORY_PLATES[activeIndex]?.id,
    theme: STORY_PLATES[activeIndex]?.theme,
    completedIndices: Array.from(completedPlates).sort((a, b) => a - b),
    isTriggered: Boolean(plates[activeIndex]?.isTriggered?.()),
    muted: isMuted(),
    transitioning: foldTransition.active,
  }),
};

// Main Animation Loop
const clock = new THREE.Clock();
let totalElapsed = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  totalElapsed += dt;

  // 1. Update page-fold transition
  if (foldTransition.active) {
    foldTransition.elapsed += dt;
    const t = Math.min(foldTransition.elapsed / foldTransition.duration, 1);

    bookStage.setPageFoldProgress(t, foldTransition.direction);

    const outPlate = plates[foldTransition.fromIndex];
    const inPlate = plates[foldTransition.toIndex];

    // Phase 1 (0 .. 0.44): outgoing plate folds flat before turning page passes vertical
    if (t < 0.44) {
      const p = easeInOutCubic(t / 0.44);
      if (outPlate) {
        outPlate.group.visible = true;
        outPlate.group.scale.y = Math.max(
          0.001,
          foldTransition.fromStartScaleY * (1 - p)
        );
        outPlate.group.rotation.x = p * 0.22;
      }
    } else if (outPlate && !foldTransition.swapped) {
      outPlate.group.visible = false;
      outPlate.group.scale.y = 0.001;
      outPlate.group.rotation.x = 0;
    }

    // Midpoint swap right as the turning page passes vertical (t = 0.5)
    if (t >= 0.5 && !foldTransition.swapped) {
      foldTransition.swapped = true;
      if (outPlate) {
        outPlate.group.visible = false;
        outPlate.group.scale.y = 0.001;
        outPlate.group.rotation.x = 0;
      }
      if (inPlate) {
        inPlate.group.visible = false;
        inPlate.group.scale.y = 0.001;
        inPlate.group.rotation.x = -0.16;
      }
    }

    // Phase 2 (0.52 .. 1.0): incoming plate unfolds cleanly behind the sweeping page
    if (t >= 0.52 && inPlate) {
      const p = Math.min(1, (t - 0.52) / 0.48);
      const unfold = Math.max(0.001, easeOutBackSoft(p));
      inPlate.group.visible = true;
      inPlate.group.scale.y = unfold;
      inPlate.group.rotation.x = (1 - Math.min(1, p * 1.25)) * -0.16;
    }

    if (t >= 1) {
      foldTransition.active = false;
      bookStage.setPageFoldProgress(0, foldTransition.direction);
      if (outPlate && foldTransition.fromIndex !== foldTransition.toIndex) {
        outPlate.group.visible = false;
        outPlate.group.scale.y = 0.001;
        outPlate.group.rotation.x = 0;
      }
      if (inPlate) {
        inPlate.group.visible = true;
        inPlate.group.scale.y = 1;
        inPlate.group.rotation.x = 0;
      }
    }
  }

  // 2. Smooth camera transition
  if (camAnim.active) {
    camAnim.elapsed += dt;
    const t = Math.min(camAnim.elapsed / camAnim.duration, 1);
    const e = easeInOutCubic(t);
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, e);
    controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, e);
    if (t >= 1) {
      camAnim.active = false;
    }
  }

  controls.update();

  // 3. Update book stage theme lighting & stars
  const isDusk = STORY_PLATES[activeIndex]?.theme === 'dusk';
  bookStage.updateTheme(isDusk, dt);

  // 4. Update active plate animations (and outgoing plate while folding)
  const activePlate = plates[activeIndex];
  if (activePlate && typeof activePlate.update === 'function') {
    activePlate.update(dt, totalElapsed);
  }
  if (
    foldTransition.active &&
    !foldTransition.swapped &&
    foldTransition.fromIndex !== activeIndex
  ) {
    plates[foldTransition.fromIndex]?.update?.(dt, totalElapsed);
  }

  renderer.render(scene, camera);
}

animate();

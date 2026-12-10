/**
 * Procedural Web Audio synthesizer for "The Pop-Up Seed's Journey".
 * Generates soft pentatonic music-box chimes, paper page-turn whooshes,
 * and warm completion chords without external audio assets.
 */

let audioCtx = null;
let masterGain = null;
let muted = false;

// Warm pentatonic motifs (Hz) tailored to each of the 5 plates
const PLATE_MOTIFS = [
  // Plate I: The Sleepy Seed — gentle water-drop C major pentatonic
  [523.25, 659.25, 783.99],
  // Plate II: Reaching for Light — rising morning warmth
  [587.33, 739.99, 880.0],
  // Plate III: The Tall Green Stem — lifting upward arpeggio
  [523.25, 659.25, 783.99, 1046.5],
  // Plate IV: The Golden Blossom — playful sunlit flutter
  [659.25, 783.99, 987.77, 1174.66],
  // Plate V: Wishes on the Wind — dreamy twilight lullaby
  [440.0, 523.25, 659.25, 783.99, 987.77],
];

function ensureContext() {
  if (typeof window === 'undefined') return null;

  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    try {
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(muted ? 0 : 0.72, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);
    } catch {
      return null;
    }
  }

  if (audioCtx && audioCtx.state === 'suspended') {
    try {
      const resumePromise = audioCtx.resume();
      if (resumePromise && typeof resumePromise.catch === 'function') {
        resumePromise.catch(() => {});
      }
    } catch {
      // Ignore autoplay policy errors before user gesture
    }
  }

  return audioCtx;
}

/**
 * Initialize or resume the Web Audio context safely.
 */
export function initAudio() {
  return ensureContext();
}

/**
 * Play a single soft music-box bell note (sine fundamental + gentle triangle harmonic).
 */
function scheduleMusicBoxNote(ctx, freq, startTime, duration = 1.05, peakGain = 0.14) {
  const noteGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2800, startTime);
  filter.frequency.exponentialRampToValueAtTime(1100, startTime + duration);

  // Fundamental sine
  const oscMain = ctx.createOscillator();
  oscMain.type = 'sine';
  oscMain.frequency.setValueAtTime(freq, startTime);

  // Soft triangle overtone (octave above, very quiet for wooden chime shimmer)
  const oscHarm = ctx.createOscillator();
  oscHarm.type = 'triangle';
  oscHarm.frequency.setValueAtTime(freq * 2, startTime);

  const harmGain = ctx.createGain();
  harmGain.gain.setValueAtTime(0.16, startTime);
  harmGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.45);

  noteGain.gain.setValueAtTime(0.0001, startTime);
  noteGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.016);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscMain.connect(filter);
  oscHarm.connect(harmGain);
  harmGain.connect(filter);
  filter.connect(noteGain);
  noteGain.connect(masterGain);

  oscMain.start(startTime);
  oscHarm.start(startTime);
  oscMain.stop(startTime + duration + 0.04);
  oscHarm.stop(startTime + duration + 0.04);
}

/**
 * Play a pentatonic music-box chime tailored to the given plate index (0..4).
 */
export function playInteractionChime(plateIndex = 0) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  try {
    const safeIdx = Math.max(0, Math.min(PLATE_MOTIFS.length - 1, Number(plateIndex) || 0));
    const motif = PLATE_MOTIFS[safeIdx];
    const now = ctx.currentTime + 0.01;
    const spacing = safeIdx === 4 ? 0.11 : 0.085;

    motif.forEach((freq, i) => {
      scheduleMusicBoxNote(ctx, freq, now + i * spacing, 1.15, 0.13);
    });
  } catch {
    // Keep audio strictly non-fatal
  }
}

/**
 * Play a gentle paper-turn whoosh (bandpass-filtered noise burst with smooth swell/decay).
 */
export function playPageTurn() {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  try {
    const now = ctx.currentTime;
    const duration = 0.44;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);

    // Slightly smoothed pink-ish noise for warm cardstock texture
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.08 * white) / 1.08;
      data[i] = last * 3.2;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.setValueAtTime(1.35, now);
    bandpass.frequency.setValueAtTime(680, now);
    bandpass.frequency.exponentialRampToValueAtTime(1550, now + 0.17);
    bandpass.frequency.exponentialRampToValueAtTime(520, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.24, now + 0.13);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(bandpass);
    bandpass.connect(env);
    env.connect(masterGain);

    noise.start(now);
    noise.stop(now + duration + 0.02);
  } catch {
    // Keep audio strictly non-fatal
  }
}

/**
 * Play a warm pentatonic major9 arpeggio chord when a plate interaction completes.
 */
export function playCompletionChord() {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  try {
    const now = ctx.currentTime + 0.02;
    // C5, E5, G5, B5, D6 — luminous storybook major9 arpeggio
    const chord = [523.25, 659.25, 783.99, 987.77, 1174.66];
    chord.forEach((freq, i) => {
      scheduleMusicBoxNote(ctx, freq, now + i * 0.068, 1.65, 0.11);
    });
  } catch {
    // Keep audio strictly non-fatal
  }
}

/**
 * Mute or unmute all procedural audio.
 */
export function setMuted(nextMuted) {
  muted = Boolean(nextMuted);
  if (audioCtx && masterGain) {
    try {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, now, 0.03);
    } catch {
      // Ignore
    }
  }
  return muted;
}

/**
 * Returns whether audio is currently muted.
 */
export function isMuted() {
  return muted;
}

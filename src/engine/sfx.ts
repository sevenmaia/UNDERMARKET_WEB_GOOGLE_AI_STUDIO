let audioCtx: AudioContext | null = null;
let muted = false;
let masterVolume = 0.8;
let radioTimerId: number | null = null;
let radioStep = 0;
let trainAudio: HTMLAudioElement | null = null;
const TRAIN_PASS_AUDIO_SRC = '/assets/aistudio/freesound_community-train-horn-fades-25194_f84a890e.mp3';

function syncTrainAudioVolume(): void {
  if (!trainAudio) return;
  trainAudio.volume = muted ? 0 : Math.max(0, Math.min(1, masterVolume * 0.55));
}

export function playTrainPassAudio(): void {
  try {
    if (muted || masterVolume <= 0 || typeof window === 'undefined') return;
    if (!trainAudio) {
      trainAudio = new Audio(TRAIN_PASS_AUDIO_SRC);
      trainAudio.preload = 'auto';
    }
    syncTrainAudioVolume();
    if (!trainAudio.paused && !trainAudio.ended) return;
    trainAudio.currentTime = 0;
    const promise = trainAudio.play();
    if (promise && typeof promise.catch === 'function') {
      promise.catch(() => {});
    }
  } catch {
    // Ignore audio errors before user gesture
  }
}

export function stopTrainPassAudio(): void {
  try {
    if (!trainAudio) return;
    if (!trainAudio.paused) {
      trainAudio.pause();
    }
    trainAudio.currentTime = 0;
  } catch {
    // Ignore audio cleanup errors
  }
}

export function setSfxMuted(nextMuted: boolean): void {
  muted = nextMuted;
  syncTrainAudioVolume();
  if (muted) {
    stopRadioMusic();
    stopTrainPassAudio();
  }
}

export function isSfxMuted(): boolean {
  return muted;
}

export function setMasterVolume(nextVol: number): void {
  masterVolume = Math.max(0, Math.min(1, nextVol));
  syncTrainAudioVolume();
}

export function getMasterVolume(): number {
  return masterVolume;
}

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) {
      audioCtx = new Ctor();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudioContext(): void {
  const ctx = getCtx();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

function playTone(freq: number, duration: number, type: OscillatorType = 'square', gainVal = 0.04, delay = 0): void {
  try {
    if (masterVolume <= 0) return;
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const effectiveGain = Math.max(0.001, gainVal * masterVolume);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(effectiveGain, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch {
    // Ignore audio errors
  }
}

function playRadioFilteredNote(freq: number, duration: number, type: OscillatorType, gainVal: number, cutoffHz = 950): void {
  try {
    if (masterVolume <= 0) return;
    const ctx = getCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const effectiveGain = Math.max(0.001, gainVal * masterVolume);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffHz, now);
    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.linearRampToValueAtTime(effectiveGain, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors
  }
}

// Warm lo-fi underground radio loop (D Dorian / Pentatonic, ~79 BPM)
const RADIO_MELODY: Array<number | null> = [
  587.33, null, 523.25, 440.0, 392.0, null, 440.0, null,
  523.25, null, 587.33, 659.25, 587.33, null, 440.0, null,
  493.88, null, 440.0, 392.0, 329.63, null, 392.0, null,
  440.0, 523.25, 440.0, null, 392.0, null, 349.23, null,
];

const RADIO_BASS: Array<number | null> = [
  146.83, null, null, null, 146.83, null, null, null,
  130.81, null, null, null, 130.81, null, null, null,
  110.0, null, null, null, 110.0, null, null, null,
  130.81, null, null, null, 146.83, null, null, null,
];

export function startRadioMusic(): void {
  if (muted || typeof window === 'undefined') return;
  unlockAudioContext();
  if (radioTimerId !== null) return;

  const tick = () => {
    if (muted) return;
    const mel = RADIO_MELODY[radioStep % RADIO_MELODY.length];
    const bass = RADIO_BASS[radioStep % RADIO_BASS.length];
    if (bass) {
      playRadioFilteredNote(bass, 0.72, 'triangle', 0.022, 480);
    }
    if (mel) {
      playRadioFilteredNote(mel, 0.34, 'sine', 0.016, 1100);
    }
    radioStep = (radioStep + 1) % RADIO_MELODY.length;
  };

  tick();
  radioTimerId = window.setInterval(tick, 380);
}

export function stopRadioMusic(): void {
  if (radioTimerId !== null) {
    window.clearInterval(radioTimerId);
    radioTimerId = null;
  }
}

export function playRadioStaticClick(turnedOn: boolean): void {
  playTone(turnedOn ? 190 : 120, 0.045, 'square', 0.03, 0);
  if (turnedOn) {
    playTone(480, 0.06, 'triangle', 0.02, 0.045);
  }
}

export function playRadioNewsJingle(): void {
  playTone(392.0, 0.07, 'triangle', 0.028, 0);
  playTone(493.88, 0.07, 'triangle', 0.028, 0.08);
  playTone(587.33, 0.14, 'triangle', 0.032, 0.16);
}

export function playStepClick(): void {
  playTone(130, 0.04, 'triangle', 0.025);
}

export function playDoorEnter(): void {
  playTone(220, 0.07, 'square', 0.035, 0);
  playTone(330, 0.09, 'square', 0.035, 0.06);
}

export function playCoinChime(): void {
  playTone(587, 0.06, 'square', 0.035, 0);
  playTone(880, 0.12, 'square', 0.035, 0.06);
}

export function playRepairClink(): void {
  playTone(440, 0.05, 'sawtooth', 0.03, 0);
  playTone(660, 0.08, 'triangle', 0.04, 0.05);
}

export function playErrorBuzz(): void {
  playTone(150, 0.11, 'sawtooth', 0.035, 0);
}

export function playMenuHover(): void {
  playTone(620, 0.035, 'triangle', 0.016, 0);
}

export function playMenuSelect(): void {
  playTone(523.25, 0.06, 'triangle', 0.032, 0);
  playTone(783.99, 0.12, 'square', 0.038, 0.05);
}

export function playMenuBack(): void {
  playTone(440, 0.05, 'triangle', 0.024, 0);
  playTone(330, 0.08, 'triangle', 0.024, 0.04);
}

let lastSprayAt = 0;
let lastClothAt = 0;
let lastSolderAt = 0;
let lastScrewAt = 0;

function playNoiseBurst(
  duration: number,
  filterFreq: number,
  filterType: BiquadFilterType,
  gainVal: number,
): void {
  try {
    if (muted || masterVolume <= 0) return;
    const ctx = getCtx();
    if (!ctx) return;
    const frameCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, frameCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);

    const gain = ctx.createGain();
    const effectiveGain = Math.max(0.001, gainVal * masterVolume);
    gain.gain.setValueAtTime(effectiveGain, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0005, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    source.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio errors
  }
}

export function playSprayMist(): void {
  const now = performance.now();
  if (now - lastSprayAt < 180) return;
  lastSprayAt = now;
  playNoiseBurst(0.14, 2600, 'bandpass', 0.045);
}

export function playClothRub(): void {
  const now = performance.now();
  if (now - lastClothAt < 140) return;
  lastClothAt = now;
  playNoiseBurst(0.07, 900, 'lowpass', 0.022);
}

export function playSolderSizzle(): void {
  const now = performance.now();
  if (now - lastSolderAt < 110) return;
  lastSolderAt = now;
  playNoiseBurst(0.09, 3800, 'highpass', 0.024);
}

export function playScrewTurn(): void {
  const now = performance.now();
  if (now - lastScrewAt < 120) return;
  lastScrewAt = now;
  playTone(520, 0.03, 'triangle', 0.022, 0);
  playTone(690, 0.035, 'square', 0.018, 0.035);
}

export function playFocusPing(): void {
  playTone(740, 0.06, 'sine', 0.03, 0);
  playTone(1046, 0.1, 'triangle', 0.028, 0.05);
}

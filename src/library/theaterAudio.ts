export type TheaterShowId = 'orquestra' | 'acustico' | 'cinema16mm' | 'peca';

let theaterMuted = true;
let audioCtx: AudioContext | null = null;
let musicIntervalId: number | null = null;
let stepIdx = 0;

function getCtx(): AudioContext | null {
  if (theaterMuted || typeof window === 'undefined') return null;
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  durSec: number,
  type: OscillatorType,
  gainPeak: number,
  attackSec = 0.02,
): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + attackSec);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durSec + 0.02);
  } catch {
    // Web Audio bloqueado antes da interação do usuário
  }
}

export function setTheaterAudioMuted(muted: boolean): void {
  theaterMuted = muted;
  if (muted) {
    stopTheaterMusic();
  }
}

export function isTheaterAudioMuted(): boolean {
  return theaterMuted;
}

export function stopTheaterMusic(): void {
  if (musicIntervalId !== null && typeof window !== 'undefined') {
    window.clearInterval(musicIntervalId);
    musicIntervalId = null;
  }
}

export function startTheaterMusic(show: TheaterShowId): void {
  stopTheaterMusic();
  if (theaterMuted || typeof window === 'undefined') return;
  stepIdx = 0;

  const tickShow = () => {
    if (theaterMuted) return;
    const i = stepIdx++;

    if (show === 'orquestra') {
      // Tema clássico de câmara em compasso suave (Ré menor / Fá maior)
      const melody = [293.66, 349.23, 440, 392, 349.23, 329.63, 293.66, 261.63];
      const bass = [146.83, 146.83, 174.61, 174.61, 164.81, 130.81, 146.83, 110];
      playTone(melody[i % melody.length], 0.42, 'triangle', 0.055, 0.04);
      if (i % 2 === 0) playTone(bass[i % bass.length], 0.55, 'sine', 0.05, 0.05);
    } else if (show === 'acustico') {
      // Dedilhado quente de violão artesanal (Sons da Baixa)
      const arp = [196, 246.94, 293.66, 392, 220, 261.63, 329.63, 392];
      playTone(arp[i % arp.length], 0.34, 'triangle', 0.06, 0.008);
      if (i % 4 === 0) playTone(98, 0.48, 'sine', 0.055, 0.01);
    } else if (show === 'cinema16mm') {
      // Pad nostálgico + leve pulso de rolo 16mm
      const pad = [220, 261.63, 246.94, 196];
      if (i % 3 === 0) playTone(pad[(i / 3) % pad.length], 1.05, 'sine', 0.042, 0.14);
      // Clique sutil mecânico de projetor
      playTone(1100 + (i % 2) * 180, 0.018, 'square', 0.008, 0.002);
    } else {
      // Peça teatral dramática
      const notes = [174.61, 207.65, 220, 196, 164.81, 196];
      playTone(notes[i % notes.length], 0.62, 'triangle', 0.05, 0.06);
      if (i % 3 === 0) playTone(110, 0.85, 'sine', 0.045, 0.08);
    }
  };

  tickShow();
  const intervalMs = show === 'cinema16mm' ? 190 : show === 'acustico' ? 320 : 460;
  musicIntervalId = window.setInterval(tickShow, intervalMs);
}

export function playApplauseSfx(): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const bursts = 8;
    for (let b = 0; b < bursts; b++) {
      const startAt = ctx.currentTime + b * 0.095 + Math.random() * 0.03;
      const dur = 0.09 + Math.random() * 0.05;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1100 + Math.random() * 700;
      filter.Q.value = 1.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.linearRampToValueAtTime(0.075, startAt + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(startAt);
      src.stop(startAt + dur + 0.01);
    }
  } catch {
    // ignore
  }
}

export function playCurtainSfx(): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const dur = 0.34;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(ctx.currentTime);
    src.stop(ctx.currentTime + dur + 0.01);
  } catch {
    // ignore
  }
}

import type { WeaponId } from './combatRenderer';

let combatAudioMuted = false;
let sharedAudioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
  if (combatAudioMuted || typeof window === 'undefined') return null;
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtor();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export function setCombatAudioMuted(muted: boolean): void {
  combatAudioMuted = muted;
}

export function isCombatAudioMuted(): boolean {
  return combatAudioMuted;
}

export function playPunchSfx(kind: 'jab' | 'hook' | 'uppercut' | 'dodge'): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const dur = kind === 'jab' ? 0.09 : kind === 'dodge' ? 0.11 : 0.15;

    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, dur);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = kind === 'dodge' ? 2.4 : 1.5;
    const startFreq =
      kind === 'jab' ? 1400 : kind === 'hook' ? 780 : kind === 'uppercut' ? 620 : 1100;
    const endFreq = kind === 'uppercut' ? 1550 : kind === 'dodge' ? 420 : 320;
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq), now + dur);

    const gain = ctx.createGain();
    const peak = kind === 'dodge' ? 0.11 : 0.16;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);
  } catch {
    // Web Audio pode ser bloqueado antes da interação do usuário
  }
}

export function playHitImpactSfx(kind: 'hit' | 'crit' | 'block' | 'ko'): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;

    // Sub-grave de impacto físico
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = kind === 'block' ? 'triangle' : 'sine';

    if (kind === 'crit') {
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
      oscGain.gain.setValueAtTime(0.32, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    } else if (kind === 'ko') {
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.42);
      oscGain.gain.setValueAtTime(0.36, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    } else if (kind === 'block') {
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.08);
      oscGain.gain.setValueAtTime(0.18, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    } else {
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.13);
      oscGain.gain.setValueAtTime(0.24, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    }

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.46);

    // Estalo do golpe / luva
    const noiseDur = kind === 'crit' ? 0.14 : kind === 'block' ? 0.06 : 0.09;
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, noiseDur);
    const filter = ctx.createBiquadFilter();
    filter.type = kind === 'block' ? 'lowpass' : 'highpass';
    filter.frequency.value = kind === 'block' ? 650 : kind === 'crit' ? 950 : 750;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(kind === 'crit' ? 0.24 : kind === 'block' ? 0.12 : 0.16, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + noiseDur);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + noiseDur);

    // Harmônico agudo de crítico ou sino de K.O.
    if (kind === 'crit' || kind === 'ko') {
      const bell = ctx.createOscillator();
      const bGain = ctx.createGain();
      bell.type = kind === 'crit' ? 'sawtooth' : 'triangle';
      bell.frequency.setValueAtTime(kind === 'crit' ? 740 : 520, now);
      bell.frequency.exponentialRampToValueAtTime(kind === 'crit' ? 1180 : 390, now + (kind === 'crit' ? 0.18 : 0.48));
      bGain.gain.setValueAtTime(kind === 'crit' ? 0.12 : 0.18, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + (kind === 'crit' ? 0.2 : 0.5));
      bell.connect(bGain);
      bGain.connect(ctx.destination);
      bell.start(now);
      bell.stop(now + 0.52);
    }
  } catch {
    // ignore
  }
}

export function playGunSfx(kind: WeaponId | 'empty' | 'reload' | 'shell'): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;

    if (kind === 'empty') {
      const click = ctx.createOscillator();
      const gain = ctx.createGain();
      click.type = 'square';
      click.frequency.setValueAtTime(1450, now);
      click.frequency.exponentialRampToValueAtTime(420, now + 0.03);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      click.connect(gain);
      gain.connect(ctx.destination);
      click.start(now);
      click.stop(now + 0.04);
      return;
    }

    if (kind === 'shell') {
      const ping = ctx.createOscillator();
      const gain = ctx.createGain();
      ping.type = 'sine';
      ping.frequency.setValueAtTime(2400 + Math.random() * 500, now);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      ping.connect(gain);
      gain.connect(ctx.destination);
      ping.start(now);
      ping.stop(now + 0.05);
      return;
    }

    if (kind === 'reload') {
      const times = [0, 0.14, 0.34];
      const freqs = [620, 880, 1180];
      times.forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freqs[idx], now + offset);
        osc.frequency.exponentialRampToValueAtTime(freqs[idx] * 0.6, now + offset + 0.045);
        gain.gain.setValueAtTime(0.11, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.055);
      });
      return;
    }

    // Disparo real: mistura corpo grave + explosão de ruído filtrado
    const isShotgun = kind === 'shotgun';
    const isRifle = kind === 'rifle';
    const dur = isShotgun ? 0.28 : isRifle ? 0.15 : 0.18;

    const punch = ctx.createOscillator();
    const punchGain = ctx.createGain();
    punch.type = isShotgun ? 'sawtooth' : 'triangle';
    punch.frequency.setValueAtTime(isShotgun ? 165 : isRifle ? 250 : 210, now);
    punch.frequency.exponentialRampToValueAtTime(34, now + (isShotgun ? 0.18 : 0.08));
    punchGain.gain.setValueAtTime(isShotgun ? 0.28 : 0.2, now);
    punchGain.gain.exponentialRampToValueAtTime(0.001, now + (isShotgun ? 0.2 : 0.09));
    punch.connect(punchGain);
    punchGain.connect(ctx.destination);
    punch.start(now);
    punch.stop(now + 0.22);

    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, dur);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = isShotgun ? 0.65 : isRifle ? 1.1 : 0.9;
    filter.frequency.setValueAtTime(isShotgun ? 1100 : isRifle ? 2100 : 1700, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + dur);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(isShotgun ? 0.34 : isRifle ? 0.22 : 0.25, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);
  } catch {
    // ignore
  }
}

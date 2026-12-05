// Lightweight 16-bit Web Audio API synthesizer for Math Rush

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'square', delay = 0, gainVal = 0.06) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
  gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration);
}

export function playStrategyBeep(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.08, 'square', 0, 0.04); // C5
}

export function playCorrectChime(enabled: boolean, multiplier = 1) {
  if (!enabled) return;
  const base = multiplier >= 3 ? 659.25 : 523.25;
  playTone(base, 0.09, 'square', 0, 0.05);
  playTone(base * 1.25, 0.09, 'square', 0.07, 0.05);
  playTone(base * 1.5, 0.16, 'square', 0.14, 0.06);
}

export function playDetourAlert(enabled: boolean) {
  if (!enabled) return;
  playTone(220, 0.12, 'triangle', 0, 0.06);
  playTone(185, 0.18, 'triangle', 0.11, 0.05);
}

// 8-bit NES-style bouncy platformer beat (original upbeat syncopated groove + noise percussion)
let musicTimer: number | null = null;
let stepIdx = 0;

function playNoiseTick(duration: number, gainVal: number) {
  const ctx = getCtx();
  if (!ctx || ctx.state !== 'running') return;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(3500, ctx.currentTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainVal, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
}

// 32-step (2-bar) bouncy 8-bit platformer pattern
const BASS_NOTES = [
  130.81, 0, 196.0, 0, 164.81, 0, 196.0, 0,
  174.61, 0, 220.0, 0, 196.0, 0, 146.83, 0,
  130.81, 0, 196.0, 0, 164.81, 0, 196.0, 0,
  174.61, 0, 196.0, 0, 130.81, 0, 196.0, 0,
];

const LEAD_NOTES = [
  659.25, 659.25, 0, 659.25, 0, 523.25, 659.25, 0,
  783.99, 0, 0, 0, 392.0, 0, 0, 0,
  523.25, 0, 0, 392.0, 0, 0, 329.63, 0,
  440.0, 0, 493.88, 0, 466.16, 440.0, 0, 0,
];

export function startArcadeMusic() {
  if (typeof window === 'undefined' || musicTimer !== null) return;
  getCtx();
  stepIdx = 0;
  musicTimer = window.setInterval(() => {
    const ctx = getCtx();
    if (!ctx || ctx.state !== 'running') return;
    const step = stepIdx % 32;
    const bass = BASS_NOTES[step];
    const lead = LEAD_NOTES[step];

    if (bass > 0) {
      playTone(bass, 0.14, 'triangle', 0, 0.06);
    }
    if (lead > 0) {
      playTone(lead, 0.1, 'square', 0, 0.025);
    }
    // Crisp 8-bit snare/hi-hat pulse on off-beats
    if (step % 4 === 2) {
      playNoiseTick(0.045, 0.018);
    }
    stepIdx = (stepIdx + 1) % 32;
  }, 165);
}

export function unlockAudioContext() {
  const ctx = getCtx();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

export function stopArcadeMusic() {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}

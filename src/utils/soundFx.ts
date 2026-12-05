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

// 16-bit Arcade Background Music Loop (C minor / cyberpunk chiptune groove)
let musicTimer: number | null = null;
let stepIdx = 0;

// Bassline (Hz) & Lead Arpeggio (Hz) over a 16-step bar
const BASS_NOTES = [130.81, 0, 130.81, 0, 155.56, 0, 174.61, 0, 196.0, 0, 196.0, 0, 155.56, 0, 174.61, 0];
const LEAD_NOTES = [523.25, 622.25, 783.99, 622.25, 587.33, 698.46, 880.0, 698.46, 523.25, 622.25, 783.99, 1046.5, 783.99, 622.25, 587.33, 466.16];

export function startArcadeMusic() {
  if (typeof window === 'undefined' || musicTimer !== null) return;
  getCtx();
  stepIdx = 0;
  musicTimer = window.setInterval(() => {
    const ctx = getCtx();
    if (!ctx || ctx.state !== 'running') return;
    const bass = BASS_NOTES[stepIdx % BASS_NOTES.length];
    const lead = LEAD_NOTES[stepIdx % LEAD_NOTES.length];
    if (bass > 0) {
      playTone(bass, 0.14, 'triangle', 0, 0.055);
    }
    if (lead > 0) {
      playTone(lead, 0.09, 'square', 0, 0.026);
    }
    stepIdx = (stepIdx + 1) % 16;
  }, 190);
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

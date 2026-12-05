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

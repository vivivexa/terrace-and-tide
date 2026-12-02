// Tiny WebAudio sound effects for Terrace & Tide: planting pops, watering
// splashes, harvest chimes and market coins. No external assets, no network,
// and every call is guarded so audio can never break the game loop.

let audioContext = null;

export function ensureAudioStarted() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch {
    audioContext = null;
  }
  return audioContext;
}

function playTone(frequency, duration, type = 'sine', volume = 0.12, delay = 0) {
  const ctx = ensureAudioStarted();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  } catch {
    // Sound is decoration; silence is always acceptable.
  }
}

export function playPlantSound() {
  playTone(320, 0.12, 'triangle', 0.14);
  playTone(480, 0.1, 'triangle', 0.1, 0.05);
}

export function playWaterSound() {
  playTone(620, 0.18, 'sine', 0.08);
  playTone(840, 0.14, 'sine', 0.06, 0.06);
  playTone(520, 0.16, 'sine', 0.05, 0.12);
}

export function playHarvestSound() {
  playTone(660, 0.12, 'triangle', 0.14);
  playTone(880, 0.12, 'triangle', 0.12, 0.07);
  playTone(1174, 0.2, 'triangle', 0.12, 0.14);
}

export function playSellSound() {
  playTone(988, 0.09, 'square', 0.06);
  playTone(1318, 0.09, 'square', 0.06, 0.06);
  playTone(1568, 0.16, 'square', 0.05, 0.12);
}

export function playBuySound() {
  playTone(784, 0.1, 'triangle', 0.12);
  playTone(1046, 0.14, 'triangle', 0.1, 0.06);
}

export function playDaySound() {
  playTone(523, 0.16, 'sine', 0.1);
  playTone(659, 0.16, 'sine', 0.1, 0.1);
  playTone(784, 0.24, 'sine', 0.1, 0.2);
}

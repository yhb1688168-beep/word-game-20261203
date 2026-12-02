// WORDCHAIN RUSH — tiny synthesised sound effects (WebAudio, no audio files).
// Every sound is built from oscillators, so the game loads nothing over the network.
let ctx = null;

function audio() {
  if (ctx === null) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, vol) {
  const c = audio();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, c.currentTime + at);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + at);
  o.stop(c.currentTime + at + dur + 0.05);
}

export function sfxGood() {
  try { tone(660, 0, 0.12, 'sine', 0.18); tone(880, 0.09, 0.16, 'sine', 0.18); } catch { /* sound is optional */ }
}

export function sfxBad() {
  try { tone(160, 0, 0.22, 'sawtooth', 0.12); } catch { /* sound is optional */ }
}

export function sfxTick() {
  try { tone(1200, 0, 0.05, 'square', 0.06); } catch { /* sound is optional */ }
}

export function sfxOver() {
  try {
    tone(523, 0, 0.18, 'sine', 0.18);
    tone(392, 0.16, 0.18, 'sine', 0.18);
    tone(330, 0.32, 0.3, 'sine', 0.18);
  } catch { /* sound is optional */ }
}

export function sfxStart() {
  try { tone(523, 0, 0.1, 'sine', 0.15); tone(784, 0.08, 0.14, 'sine', 0.15); } catch { /* sound is optional */ }
}

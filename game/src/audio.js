// Tiny WebAudio sound kit: every sound is synthesized, nothing is loaded.
// Sounds stay quiet and short — a night room, not an arcade.
let ac = null;
function ctx() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, dur = 0.12, type = 'sine', gain = 0.06, delay = 0) {
  const a = ctx(); if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export function blip(freq = 600) { tone(freq, 0.08, 'triangle', 0.045); }
export function clunk() { tone(96, 0.22, 'square', 0.07); tone(64, 0.3, 'sine', 0.09, 0.02); }
export function chime() { tone(880, 0.16, 'sine', 0.05); tone(1318, 0.22, 'sine', 0.045, 0.09); }
export function fanfare() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.06, i * 0.13));
  tone(1568, 0.5, 'sine', 0.04, 0.55);
}

// The headphones' music: a slow loop made on the spot (no file, no rights),
// four chords and a melody over them. Off until the visitor turns it on; the
// choice is remembered.
const KEY = 'lj-music';
const BEAT = 0.85; // seconds
// how loud: the whole mix, each chord note, the melody
export const MIX = { LEVEL: 0.5, PAD: 0.16, LEAD: 0.3 };

export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// Fmaj7 | C | Am7 | G, a bar each; the melody: [beat, note, beats long]
export const SCORE = {
  beats: 4,
  chords: [[53, 57, 60, 64], [48, 55, 60, 64], [45, 52, 55, 60], [43, 50, 55, 59]],
  melody: [
    [0, 76, 1.5], [1.5, 72, 0.5], [2, 69, 1], [3, 72, 1],
    [4, 76, 1.5], [5.5, 79, 0.5], [6, 72, 2],
    [8, 72, 1], [9, 76, 1], [10, 79, 1.5], [11.5, 76, 0.5],
    [12, 74, 1.5], [13.5, 71, 0.5], [14, 67, 2]
  ]
};

export function musicOn() {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}
export function setMusic(on) {
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* not remembered: fine */ }
}

let ctx = null, out = null, timer = 0, bar = 0, t0 = 0;
export const playing = () => !!timer;

function note(midi, at, len, type, level, dest) {
  const o = ctx.createOscillator(), env = ctx.createGain();
  o.type = type;
  o.frequency.value = hz(midi);
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(level, at + (type === 'sine' ? 0.04 : 0.6));
  env.gain.linearRampToValueAtTime(0, at + len);
  o.connect(env).connect(dest);
  o.start(at);
  o.stop(at + len + 0.05);
}

function playBar() {
  const { beats, chords, melody } = SCORE, i = bar % chords.length, at = t0 + bar * beats * BEAT;
  chords[i].forEach((n) => note(n, at, beats * BEAT + 0.4, 'triangle', MIX.PAD, out));
  melody.filter(([b]) => Math.floor(b / beats) === i).forEach(([b, n, len]) => note(n, at + (b % beats) * BEAT, len * BEAT, 'sine', MIX.LEAD, out));
  bar++;
}

export function startMusic(audio) {
  if (timer || !audio) return;
  ctx = audio;
  const soft = ctx.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 1600;
  out = ctx.createGain();
  out.gain.setValueAtTime(0, ctx.currentTime);
  out.gain.linearRampToValueAtTime(MIX.LEVEL, ctx.currentTime + 2); // fades in
  out.connect(soft).connect(ctx.destination);
  bar = 0;
  t0 = ctx.currentTime + 0.1;
  playBar();
  // each bar is scheduled one bar ahead, so a busy page never makes it stutter
  timer = setInterval(playBar, SCORE.beats * BEAT * 1000);
  playBar();
}

export function stopMusic() {
  if (!timer) return;
  clearInterval(timer);
  timer = 0;
  const fading = out;
  fading.gain.cancelScheduledValues(ctx.currentTime);
  fading.gain.setValueAtTime(fading.gain.value, ctx.currentTime);
  fading.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
  setTimeout(() => fading.disconnect(), 1500);
}

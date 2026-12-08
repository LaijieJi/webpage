// One ring of an old bell phone, made on the spot (no sound file): two short
// trills, quiet.
//
// Browsers, Safari above all, only let a page make sound through an audio
// context started during a key press or tap. So one context is unlocked on the
// visitor's gestures and every ring reuses it, even rings that happen later
// (walking through a door, closing a panel).
let ctx = null;

export function unlockSound() {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'running') return;
    ctx.resume();
    // iOS also wants something actually played inside the gesture
    const blank = ctx.createBufferSource();
    blank.buffer = ctx.createBuffer(1, 1, 22050);
    blank.connect(ctx.destination);
    blank.start();
  } catch { /* no sound: nothing lost */ }
}

// the one unlocked context, for the headphones' music too
export const audio = () => ctx;

export function ringOnce() {
  if (!ctx) return;
  if (ctx.state === 'running') play();
  else ctx.resume().then(play, () => {});
}

function play() {
  try {
    const out = ctx.createGain();
    out.gain.value = 0.05;
    out.connect(ctx.destination);
    [0, 0.6].forEach((start) => {
      const t0 = ctx.currentTime + 0.05 + start, len = 0.42;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t0);
      env.gain.linearRampToValueAtTime(1, t0 + 0.02);
      env.gain.setValueAtTime(1, t0 + len - 0.06);
      env.gain.linearRampToValueAtTime(0, t0 + len);
      env.connect(out);
      // the clapper hitting the bells, 20 times a second
      const trill = ctx.createGain();
      trill.gain.value = 0.5;
      trill.connect(env);
      const lfo = ctx.createOscillator(), depth = ctx.createGain();
      lfo.type = 'square';
      lfo.frequency.value = 20;
      depth.gain.value = 0.5;
      lfo.connect(depth).connect(trill.gain);
      lfo.start(t0); lfo.stop(t0 + len);
      [880, 1170].forEach((f) => { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(trill); o.start(t0); o.stop(t0 + len); });
    });
  } catch { /* no sound: nothing lost */ }
}

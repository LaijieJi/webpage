import { test, expect, beforeEach, vi } from 'vitest';

let music, started;
beforeEach(async () => {
  vi.resetModules();
  vi.useFakeTimers();
  const store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } };
  music = await import('./music.js');
  started = 0;
});

// a stand-in AudioContext that counts the notes played
function fakeCtx() {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} });
  const node = () => ({ gain: param(), frequency: param(), Q: param(), type: '', connect(n) { return n; }, disconnect() {}, start() { started++; }, stop() {} });
  return { state: 'running', currentTime: 0, destination: {}, createGain: node, createOscillator: node, createBiquadFilter: node };
}

test('notes are tuned to A 440', () => {
  expect(music.hz(69)).toBeCloseTo(440);
  expect(music.hz(81)).toBeCloseTo(880);
});

test('the melody only sings notes of the chord under it, and fits in the loop', () => {
  const { chords, melody, beats } = music.SCORE;
  melody.forEach(([beat, note]) => {
    expect(beat).toBeLessThan(chords.length * beats);
    const chord = chords[Math.floor(beat / beats)];
    expect(chord.map((n) => n % 12)).toContain(note % 12);
  });
});

test('every visit starts silent, whatever was chosen last time', async () => {
  localStorage.setItem('lj-music', '1');
  vi.resetModules();
  const m = await import('./music.js');
  expect(m.playing()).toBe(false);
  expect(m.musicOn).toBeUndefined(); // nothing to bring it back on by itself
});

test('playing schedules notes bar after bar; stopping schedules no more', () => {
  music.startMusic(fakeCtx());
  vi.advanceTimersByTime(20000);
  expect(started).toBeGreaterThan(8);
  music.stopMusic();
  const after = started;
  vi.advanceTimersByTime(20000);
  expect(started).toBe(after);
});

test('loud enough to hear at an ordinary volume, never loud enough to clip', () => {
  const { LEVEL, PAD, LEAD } = music.MIX;
  const all = LEVEL * (4 * PAD + LEAD); // every voice at its peak at once
  expect(all).toBeLessThanOrEqual(0.9);
  expect(LEVEL * LEAD).toBeGreaterThanOrEqual(0.08); // the melody alone (0.036 was inaudible)
  expect(LEVEL * LEAD).toBeLessThan(0.15); // 0.15 was a little loud
});

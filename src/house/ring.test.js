import { test, expect, beforeEach, vi } from 'vitest';

// a stand-in for the browser's AudioContext: records what gets played
function fakeAudio() {
  const log = { created: 0, resumed: 0, started: 0 };
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {} });
  const node = () => ({ gain: param(), frequency: param(), type: '', connect(n) { return n; }, start() { log.started++; }, stop() {} });
  class Ctx {
    constructor() { log.created++; this.state = 'suspended'; this.currentTime = 0; this.destination = {}; }
    resume() { log.resumed++; this.state = 'running'; return Promise.resolve(); }
    createGain() { return node(); }
    createOscillator() { return node(); }
    createBuffer() { return {}; }
    createBufferSource() { return node(); }
  }
  globalThis.window = { AudioContext: Ctx };
  return log;
}

let log, ring;
beforeEach(async () => {
  vi.resetModules();
  log = fakeAudio();
  ring = await import('./ring.js');
});

test('no ring before a gesture has unlocked sound', () => {
  ring.ringOnce();
  expect(log.created).toBe(0);
});

test('a gesture starts one shared context, and later rings reuse it', async () => {
  ring.unlockSound();
  expect(log.created).toBe(1);
  expect(log.resumed).toBe(1);
  ring.ringOnce();
  ring.ringOnce();
  await Promise.resolve();
  expect(log.created).toBe(1);
  expect(log.started).toBeGreaterThan(1);
});

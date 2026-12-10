// The home card introduces Laijie once a session, then folds into his name and
// the light line. Storage can be blocked (private mode): then it just folds each visit.
const KEY = 'lj-welcomed';

export function welcomed(storage) {
  try { return storage.getItem(KEY) === '1'; } catch { return false; }
}

export function markWelcomed(storage) {
  try { storage.setItem(KEY, '1'); } catch { /* not remembered: it folds again next time */ }
}

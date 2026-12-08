// Where the visitor was standing, kept for the session so closing a panel (or
// coming back) puts them in the same room, same place.
import { ROOMS } from './rooms.js';

const KEY = 'lj-house-spot';
const VIEWS = ['front', 'back', 'side'];
const store0 = () => (typeof sessionStorage === 'undefined' ? null : sessionStorage);

export function saveSpot(spot, store = store0()) {
  try { store?.setItem(KEY, JSON.stringify(spot)); } catch { /* private mode, full storage: forget it */ }
}

export function loadSpot(store = store0()) {
  try {
    const s = JSON.parse(store?.getItem(KEY) ?? 'null');
    if (!s || !ROOMS[s.room]?.built) return null;
    if (!Number.isFinite(s.x) || !Number.isFinite(s.z) || !VIEWS.includes(s.view)) return null;
    return { room: s.room, x: s.x, z: s.z, view: s.view, flip: Boolean(s.flip) };
  } catch {
    return null;
  }
}

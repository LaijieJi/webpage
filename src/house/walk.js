// Walking around a room: which keys count, what blocks, what is in reach.

const DIRS = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0]
};

export function inputDir(keys) {
  let x = 0, z = 0;
  keys.forEach((k) => { if (DIRS[k]) { x += DIRS[k][0]; z += DIRS[k][1]; } });
  return { x: Math.sign(x), z: Math.sign(z) };
}

const EDITABLE = new Set(['INPUT', 'TEXTAREA', 'SELECT']);
const ACTIVE = new Set(['A', 'BUTTON', 'SUMMARY']); // Enter on these is theirs

// What a key press means to the house, or null when it belongs to someone else.
export function shouldHandleKey(e, ui) {
  if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return null;
  const t = e.target || {};
  if (EDITABLE.has(t.tagName) || t.isContentEditable) return null;
  if (e.code === 'Escape') return ui.panelOpen || ui.bagOpen || ui.indexOpen ? 'close' : null;
  if (ui.panelOpen) return null;
  if (e.code === 'KeyI') return 'bag';
  if (e.code === 'KeyM') return 'index';
  if (ui.bagOpen || ui.indexOpen) return null;
  if (DIRS[e.code]) return 'move';
  if (e.code === 'KeyE') return 'interact';
  if (e.code === 'Enter' && !ACTIVE.has(t.tagName)) return 'interact';
  return null;
}

const MARGIN = 0.5;

export function blocked(room, x, z) {
  const hw = room.w / 2 - MARGIN, hd = room.d / 2 - MARGIN;
  if (x < -hw || x > hw || z < -hd || z > hd) return true;
  return [...room.objects, ...room.decor].some((o) => !o.wall && o.block && Math.abs(x - o.x) < o.block[0] / 2 + 0.2 && Math.abs(z - o.z) < o.block[1] / 2 + 0.25);
}

export function move(room, pos, dir, dt, speed = 3.2) {
  const len = Math.hypot(dir.x, dir.z);
  if (!len) return { ...pos };
  const step = (speed * dt) / len;
  let { x, z } = pos;
  if (!blocked(room, x + dir.x * step, z)) x += dir.x * step;
  if (!blocked(room, x, z + dir.z * step)) z += dir.z * step;
  return { x, z };
}

// Where you stand to use something.
export function interactPoint(room, o) {
  const wall = o.wall;
  if (wall === 'back') return { x: o.at, z: -room.d / 2 + 0.9 };
  if (wall === 'left') return { x: -room.w / 2 + 0.9, z: o.at };
  if (wall === 'right') return { x: room.w / 2 - 0.9, z: o.at };
  if (wall === 'front') return { x: o.at, z: room.d / 2 - 0.7 };
  return { x: o.x, z: o.z + o.block[1] / 2 + 0.6 };
}

export function nearest(room, pos, reach = 1.5) {
  let best = null, bestD = reach;
  const consider = (item, kind) => {
    const p = interactPoint(room, item);
    const d = Math.hypot(p.x - pos.x, p.z - pos.z);
    if (d < bestD) { bestD = d; best = { ...item, kind }; }
  };
  room.objects.forEach((o) => consider(o, 'object'));
  room.doors.forEach((d) => consider(d, 'door'));
  return best;
}

export function facingFor(dx, dz, prev) {
  if (!dx && !dz) return prev;
  if (Math.abs(dx) > Math.abs(dz)) return { view: 'side', flip: dx < 0 };
  return { view: dz < 0 ? 'back' : 'front', flip: false };
}

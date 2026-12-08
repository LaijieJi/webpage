// Where the camera sits for a visitor at `pos`: high and in front, following
// them part of the way. In portrait it backs off a little and widens its view
// until the room's width fits - backing off alone would lose the room in fog.
const FOV = 26;
const OFFSET = [0, 5.2, 16.2]; // from the target, landscape
const MAX_BACK = 1.6;

export function cameraFor(aspect, pos, room) {
  // in portrait the view is already as wide as the room: following sideways
  // would push the far wall out of frame
  const target = [aspect < 1 ? 0 : pos.x * 0.55, 0.5, pos.z * 0.35 - 1.2]; // low enough that the walls' tops sit near the top of the screen
  // a smaller room than the usual 10 × 7 brings the camera in, so it still fills the screen
  const fit = Math.min(1.2, Math.max(0.72, room.w / 10, room.d / 7));
  const base = Math.hypot(...OFFSET) * fit;
  let dist = base, fov = FOV;
  if (aspect < 1) {
    const half = room.w / 2 + 1;
    const hfov = 2 * Math.atan(Math.tan((FOV * Math.PI) / 360) * aspect);
    dist = Math.min(base * MAX_BACK, Math.max(base, half / Math.tan(hfov / 2)));
    const needH = Math.atan(half / dist); // half the horizontal angle the width needs
    fov = Math.max(FOV, (2 * Math.atan(Math.tan(needH) / aspect) * 180) / Math.PI);
  }
  const k = dist / Math.hypot(...OFFSET);
  return { position: target.map((v, i) => v + OFFSET[i] * k), target, fov };
}

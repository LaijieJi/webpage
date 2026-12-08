// The real sky over Valencia: where the sun and moon are, and how lit the moon
// is. Low-precision astronomy, good to well under a degree.

const LAT = 39.47;
const LON = -0.38;
const R = Math.PI / 180;
const OBLIQUITY = 23.4397 * R;

/* ---- Low-precision astronomy (after Meeus; good to well under a degree) --- */
const daysSinceJ2000 = (date) => (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 864e5;
const rightAscension = (l, b) => Math.atan2(Math.sin(l) * Math.cos(OBLIQUITY) - Math.tan(b) * Math.sin(OBLIQUITY), Math.cos(l));
const declination = (l, b) => Math.asin(Math.sin(b) * Math.cos(OBLIQUITY) + Math.cos(b) * Math.sin(OBLIQUITY) * Math.sin(l));

function sunCoords(d) {
  const M = (357.5291 + 0.98560028 * d) * R;
  const C = (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) * R;
  const L = M + C + 102.9372 * R + Math.PI;
  return { ra: rightAscension(L, 0), dec: declination(L, 0), dist: 149598000 };
}

function moonCoords(d) {
  const L = (218.316 + 13.176396 * d) * R;
  const M = (134.963 + 13.064993 * d) * R;
  const F = (93.272 + 13.22935 * d) * R;
  const l = L + 6.289 * R * Math.sin(M);
  const b = 5.128 * R * Math.sin(F);
  return { ra: rightAscension(l, b), dec: declination(l, b), dist: 385001 - 20905 * Math.cos(M) };
}

// Elevation above the horizon, and the compass bearing it shines from (0 = north).
function place({ ra, dec }, d) {
  const lw = -LON * R;
  const phi = LAT * R;
  const H = (280.16 + 360.9856235 * d) * R - lw - ra;
  const elevation = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  const fromSouth = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi));
  return { elevation: elevation / R, azimuth: ((fromSouth / R + 180) % 360 + 360) % 360 };
}

export function sky(date) {
  const d = daysSinceJ2000(date);
  const s = sunCoords(d);
  const m = moonCoords(d);
  // How much of the moon's face is lit, 0 (new) to 1 (full).
  const phi = Math.acos(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra));
  const inc = Math.atan2(s.dist * Math.sin(phi), m.dist - s.dist * Math.cos(phi));
  return { sun: place(s, d), moon: { ...place(m, d), lit: (1 + Math.cos(inc)) / 2 } };
}


// The same moment in words, for the line under the card: what is lighting
// the desk, and when, in Valencia's time. Follows lightingAt: in the dark
// theme it is always night.
export function lightNote(date, dark = false) {
  const { sun, moon } = sky(date);
  const el = sun.elevation;
  const morning = sun.azimuth < 180;
  let what;
  if (!dark && el >= 8) what = morning ? 'morning sun' : 'afternoon sun';
  else if (!dark && el >= -3) what = morning ? 'sunrise' : 'sunset';
  else if (!dark && el >= -10) what = morning ? 'dawn' : 'dusk';
  else what = moon.elevation > 0 && moon.lit > 0.25 ? 'moonlight' : 'lamplight';
  const time = date.toLocaleTimeString('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' });
  return `light over Valencia | ${time} | ${what}`;
}


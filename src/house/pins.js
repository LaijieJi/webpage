// A trip's place on the map board: [lat, lon] to pixels on the 60×40 board.
// The board shows roughly lon -10..30, lat 36..60.
const LON = [-10, 30], LAT = [36, 60];

export function pinFor(coords) {
  if (!coords) return null;
  const [lat, lon] = coords;
  const x = 3 + ((lon - LON[0]) / (LON[1] - LON[0])) * 52;
  const y = 3 + ((LAT[1] - lat) / (LAT[1] - LAT[0])) * 32;
  return { x: Math.max(3, Math.min(55, Math.round(x))), y: Math.max(3, Math.min(35, Math.round(y))) };
}

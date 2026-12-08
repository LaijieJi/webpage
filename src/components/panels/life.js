// The places I've lived, as stops on a line; scrolling the /me panel walks it.
// `x` is where a stop sits on the 1000-wide route drawing.
export const STOPS = [
  { x: 40, year: 2004, place: 'Málaga', note: 'Born here. Barely stayed.' },
  { x: 260, year: 2005, place: 'Shangkou, Qingtian', note: "My grandparents' village, until I was two or three." },
  { x: 470, year: 2007, place: 'Águilas, Murcia', note: 'My cousins took me to the library.' },
  { x: 640, year: 2013, place: 'Ribarroja, Valencia', note: 'Valencian was hard the first year. After that it wasn’t.' },
  { x: 820, year: 2025, place: 'Munich', note: 'An Erasmus semester at TUM.' },
  { x: 960, year: 2026, place: 'Valencia', note: "Developer at Wegrant. A master's in AI at the UPV." }
];

// Each language, where it came from, and the stop it arrived at.
export const LANGUAGES = [
  { name: 'Qingtian dialect', from: 'at home', at: 1 },
  { name: 'Spanish', from: 'Águilas, and a lot of library books', at: 2 },
  { name: 'Valencian', from: 'Ribarroja, after a difficult first year', at: 3 },
  { name: 'English', from: 'school, and a childhood of video games that only came in English', at: 3 },
  { name: 'Mandarin', from: 'classes in Valencia; I get by, not fluently', at: 3 },
  { name: 'German', from: 'a one-semester A1 course at university, then Munich', at: 4 }
];

const HOLD = 0.35; // of each leg, spent standing at the stop before moving on
const END = 0.15; // of the scroll, spent at the last stop

// Where on the route progress p (0..1) is: the stop reached, the year shown,
// and how much of the line is drawn (0..1). The place, its languages and the
// year change together, on arrival; between stops the year counts up but never
// shows the next stop's year before getting there.
export function lifeAt(p) {
  const f = Math.max(0, Math.min(1, p / (1 - END))) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 1, Math.floor(f));
  const a = STOPS[i], b = STOPS[Math.min(i + 1, STOPS.length - 1)];
  const t = Math.max(0, (f - i - HOLD) / (1 - HOLD)); // 0 while standing, then travelling
  const x = a.x + (b.x - a.x) * t;
  const years = b.year - a.year;
  return { i, year: a.year + (years ? Math.min(years - 1, Math.floor(years * t)) : 0), drawn: (x - STOPS[0].x) / (STOPS.at(-1).x - STOPS[0].x) };
}

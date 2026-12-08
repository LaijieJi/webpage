// The places I've lived, as chapters on /me; a line beside them draws as you read.
export const CHAPTERS = [
  { year: 2004, place: 'Málaga', text: 'I was born here, though I only stayed for a couple of months: then my parents took me to the village they come from.' },
  { year: 2005, place: 'Shangkou, Qingtian', text: "My grandparents' village, where I lived until I was two or three. What came back with me is the Qingtian dialect we still speak at home, and a taste for maibing I never lost." },
  { year: 2007, place: 'Águilas, Murcia', text: "Back in Spain, by the sea. My cousins used to take me to the library, and I'd come home with books. That's where I started to like reading." },
  { year: 2013, place: 'Ribarroja, Valencia', text: 'We moved near Valencia. Valencian was hard the first year, and after that it started to become easier. Later came Computer Engineering at the UPV.' },
  { year: 2025, place: 'Munich', text: 'An Erasmus semester at TUM, with one semester of German behind me. That year, and the trips that came after it, to Prague, Trieste, Vienna and around Bavaria, widened how I see the world a lot.' },
  { year: 2026, place: 'Valencia', text: "A developer at Wegrant, in the middle of a master's in AI at the UPV. Reading and photography are what help me look at things from another angle, even if the camera comes out less often than I'd like." }
];

// How far the line is drawn when the reader's eye is at `mid` (px from the
// top of the list; Infinity at the end of the panel), and how many of the
// dots (px from the top, ascending) it has reached.
export function railAt(mid, dots) {
  const drawn = Math.max(0, Math.min(mid, dots.at(-1) ?? 0));
  return { drawn, lit: dots.filter((y) => y <= drawn).length };
}

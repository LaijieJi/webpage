// Maps photography entry slugs to a hero image (JPEG + WebP), a place label and
// where it is ([lat, lon], for the pin on the house's map),
// used by the gallery plates and the photo-story header.
import { munichImg, bavariaImg, leafImg, triesteImg, pragueImg, schneebergImg } from './media.js';

export const photoMedia = {
  'hiking-bavaria': { image: bavariaImg.src, webp: bavariaImg.webp, ratio: bavariaImg.ratio, place: 'Herzogstand | ’26', coords: [47.61, 11.3] },
  'munich-landmarks': { image: munichImg.src, webp: munichImg.webp, ratio: munichImg.ratio, place: 'München', coords: [48.14, 11.58] },
  'trieste': { image: triesteImg.src, webp: triesteImg.webp, ratio: triesteImg.ratio, place: 'Trieste | ’26', coords: [45.65, 13.78] },
  'prague': { image: pragueImg.src, webp: pragueImg.webp, ratio: pragueImg.ratio, place: 'Praha | ’26', coords: [50.08, 14.43] },
  'vienna-schneeberg': { image: schneebergImg.src, webp: schneebergImg.webp, ratio: schneebergImg.ratio, place: 'Schneeberg | ’26', coords: [47.77, 15.81] }
};

export const fallbackMedia = { image: leafImg.src, webp: leafImg.webp, ratio: leafImg.ratio, place: '' };

export function mediaFor(slug) {
  return photoMedia[slug] || fallbackMedia;
}

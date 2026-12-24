// Maps photography entry slugs to a hero image (JPEG + WebP) and a place label,
// used by the gallery plates and the photo-story header.
import { munichImg, bavariaImg, leafImg, triesteImg, pragueImg, schneebergImg } from './media.js';

export const photoMedia = {
  'hiking-bavaria': { image: bavariaImg.src, webp: bavariaImg.webp, ratio: bavariaImg.ratio, blur: bavariaImg.blur, place: 'Herzogstand | ’26' },
  'munich-landmarks': { image: munichImg.src, webp: munichImg.webp, ratio: munichImg.ratio, blur: munichImg.blur, place: 'München' },
  'trieste': { image: triesteImg.src, webp: triesteImg.webp, ratio: triesteImg.ratio, blur: triesteImg.blur, place: 'Trieste | ’26' },
  'prague': { image: pragueImg.src, webp: pragueImg.webp, ratio: pragueImg.ratio, blur: pragueImg.blur, place: 'Praha | ’26' },
  'vienna-schneeberg': { image: schneebergImg.src, webp: schneebergImg.webp, ratio: schneebergImg.ratio, blur: schneebergImg.blur, place: 'Schneeberg | ’26' }
};

export const fallbackMedia = { image: leafImg.src, webp: leafImg.webp, ratio: leafImg.ratio, blur: leafImg.blur, place: '' };

export function mediaFor(slug) {
  return photoMedia[slug] || fallbackMedia;
}

// Maps photography entry slugs to a hero image (JPEG + WebP) and a place label,
// used by the gallery plates and the photo-story header.
import { munichImg, bavariaImg, leafImg, triesteImg, pragueImg, schneebergImg } from './media.js';

// hue: the page's tint, a colour in the photo (oklch degrees, picked by eye: the
// average is the same blue sky in most of them): the haze, the bronze rider, the
// shutters, the trees by the river, the larches.
export const photoMedia = {
  'hiking-bavaria': { hue: 255, image: bavariaImg.src, webp: bavariaImg.webp, ratio: bavariaImg.ratio, blur: bavariaImg.blur, place: 'Herzogstand | ’26' },
  'munich-landmarks': { hue: 175, image: munichImg.src, webp: munichImg.webp, ratio: munichImg.ratio, blur: munichImg.blur, place: 'München' },
  'trieste': { hue: 28, image: triesteImg.src, webp: triesteImg.webp, ratio: triesteImg.ratio, blur: triesteImg.blur, place: 'Trieste | ’26' },
  'prague': { hue: 140, image: pragueImg.src, webp: pragueImg.webp, ratio: pragueImg.ratio, blur: pragueImg.blur, place: 'Praha | ’26' },
  'vienna-schneeberg': { hue: 62, image: schneebergImg.src, webp: schneebergImg.webp, ratio: schneebergImg.ratio, blur: schneebergImg.blur, place: 'Schneeberg | ’26' }
};

export const fallbackMedia = { image: leafImg.src, webp: leafImg.webp, ratio: leafImg.ratio, blur: leafImg.blur, place: '' };

export function mediaFor(slug) {
  return photoMedia[slug] || fallbackMedia;
}

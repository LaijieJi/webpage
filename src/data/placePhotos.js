// A photograph of each place on /me, by its chapter's year (components/panels/life.js),
// cropped for the phone. Munich's is his own; the rest are from Wikimedia
// Commons, and their licences ask for the author's name beside them.
import blur from './blur.json';
import p2004Jpg from '../assets/media/place-2004.jpeg';
import p2004Webp from '../assets/media/place-2004.webp';
import p2005Jpg from '../assets/media/place-2005.jpeg';
import p2005Webp from '../assets/media/place-2005.webp';
import p2007Jpg from '../assets/media/place-2007.jpeg';
import p2007Webp from '../assets/media/place-2007.webp';
import p2013Jpg from '../assets/media/place-2013.jpeg';
import p2013Webp from '../assets/media/place-2013.webp';
import p2025Jpg from '../assets/media/place-2025.jpeg';
import p2025Webp from '../assets/media/place-2025.webp';
import p2026Jpg from '../assets/media/place-2026.jpeg';
import p2026Webp from '../assets/media/place-2026.webp';

const commons = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`;
const cc = (kind, version) => ({ licence: `CC ${kind} ${version}`, licenceUrl: `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/` });

export const PLACE_PHOTOS = {
  2004: { src: p2004Jpg, blur: blur['place-2004'], webp: p2004Webp, credit: { by: '07', url: commons('Sunset in Port of Malaga.jpg'), ...cc('BY-SA', '4.0') } },
  2005: { src: p2005Jpg, blur: blur['place-2005'], webp: p2005Webp, credit: { by: 'Zicheng zic', url: commons('Scenery of Fangshan township, Qingtian county.jpg'), licence: 'CC0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' } },
  2007: { src: p2007Jpg, blur: blur['place-2007'], webp: p2007Webp, credit: { by: 'Rietje Swart', url: commons('Águilas. - Flickr - Rietje Swart.jpg'), ...cc('BY-SA', '2.0') } },
  2013: { src: p2013Jpg, blur: blur['place-2013'], webp: p2013Webp, credit: { by: 'Enrique Íñiguez Rodríguez', url: commons('Riba-roja. Vista des del pont vell 1.jpg'), ...cc('BY-SA', '3.0') } },
  2025: { src: p2025Jpg, blur: blur['place-2025'], webp: p2025Webp },
  2026: { src: p2026Jpg, blur: blur['place-2026'], webp: p2026Webp, credit: { by: 'Tibor Kovacs', url: commons('Valencia trip59.jpg'), ...cc('BY', '2.0') } }
};

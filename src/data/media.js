// Central image descriptors: a JPEG fallback + a WebP srcset for each photo.
// WebP variants are generated with cwebp (see assets/media/*.webp).
import munichJpg from '../assets/media/CC41B5D9-DBE7-4E0C-8089-DEC0EE1275A1_1_105_c.jpeg';
import munich640 from '../assets/media/munich-640.webp';
import munich1024 from '../assets/media/munich-1024.webp';

import leafJpg from '../assets/media/CF12C5E8-3BBE-4973-8C44-2B4ABD00A866_1_105_c.jpeg';
import leaf640 from '../assets/media/leaf-640.webp';
import leaf1024 from '../assets/media/leaf-1024.webp';

import bavariaJpg from '../assets/media/bavaria-alpine.jpeg';
import bavaria640 from '../assets/media/bavaria-640.webp';
import bavaria1280 from '../assets/media/bavaria-1280.webp';
import bavaria1600 from '../assets/media/bavaria-1600.webp';

import triesteJpg from '../assets/media/trieste-1600.jpeg';
import trieste640 from '../assets/media/trieste-640.webp';
import trieste1280 from '../assets/media/trieste-1280.webp';
import trieste1600 from '../assets/media/trieste-1600.webp';

import pragueJpg from '../assets/media/prague-1600.jpeg';
import prague640 from '../assets/media/prague-640.webp';
import prague1280 from '../assets/media/prague-1280.webp';
import prague1600 from '../assets/media/prague-1600.webp';

import schneebergJpg from '../assets/media/schneeberg-1600.jpeg';
import schneeberg640 from '../assets/media/schneeberg-640.webp';
import schneeberg1280 from '../assets/media/schneeberg-1280.webp';
import schneeberg1600 from '../assets/media/schneeberg-1600.webp';

export const munichImg = { src: munichJpg, webp: `${munich640} 640w, ${munich1024} 1024w`, ratio: '1024 / 768' };
export const leafImg = { src: leafJpg, webp: `${leaf640} 640w, ${leaf1024} 1024w`, ratio: '1024 / 768' };
import wallpaperJpg from '../assets/media/wallpaper.jpeg';
import wallpaper768 from '../assets/media/wallpaper-768.webp';

// his phone's wallpaper: a lake in autumn, his own photo
export const wallpaperImg = { src: wallpaperJpg, webp: `${wallpaper768} 768w`, ratio: '768 / 1024' };
export const bavariaImg = { src: bavariaJpg, webp: `${bavaria640} 640w, ${bavaria1280} 1280w, ${bavaria1600} 1600w`, ratio: '1280 / 853' };
export const triesteImg = { src: triesteJpg, webp: `${trieste640} 640w, ${trieste1280} 1280w, ${trieste1600} 1600w`, ratio: '1280 / 1024' };
export const pragueImg = { src: pragueJpg, webp: `${prague640} 640w, ${prague1280} 1280w, ${prague1600} 1600w`, ratio: '1280 / 769' };
export const schneebergImg = { src: schneebergJpg, webp: `${schneeberg640} 640w, ${schneeberg1280} 1280w, ${schneeberg1600} 1600w`, ratio: '1280 / 854' };

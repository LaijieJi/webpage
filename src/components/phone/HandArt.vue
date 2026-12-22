<template>
  <!-- His right hand round the phone, drawn like the desk: no outlines, matte,
       light from the left. In the phone's own units (300 x 650), so
       it always fits the frame. "back" is the palm and the arm, behind the
       phone; "front" is what closes over its edges, the thumb and the four
       fingertips, never reaching the screen. Decorative. -->
  <svg class="hand" :class="`hand--${part}`" :viewBox="BOX[part].join(' ')" :style="boxStyle(BOX[part])" aria-hidden="true" focusable="false">
    <template v-if="part === 'back'">
      <defs>
        <linearGradient id="skin-arm" gradientUnits="userSpaceOnUse" x1="270" y1="850" x2="500" y2="735"><stop offset="0" stop-color="#e9c0a3" /><stop offset="0.55" stop-color="#e2b596" /><stop offset="1" stop-color="#d3a081" /></linearGradient>
        <linearGradient id="skin-thumb" gradientUnits="userSpaceOnUse" x1="300" y1="430" x2="440" y2="455"><stop offset="0" stop-color="#e8bfa2" /><stop offset="0.55" stop-color="#e4b899" /><stop offset="1" stop-color="#d6a485" /></linearGradient>
        <linearGradient id="skin-tip" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="#ebc3a7" /><stop offset="0.6" stop-color="#e2b596" /><stop offset="1" stop-color="#d09c7d" /></linearGradient>
        <linearGradient id="skin-finger" x1="0" y1="0" x2="0.1" y2="1"><stop offset="0" stop-color="#c69474" /><stop offset="1" stop-color="#a97558" /></linearGradient>
        <linearGradient id="nail" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d0bd" /><stop offset="1" stop-color="#e6bda6" /></linearGradient>
        <linearGradient id="band" gradientUnits="userSpaceOnUse" x1="270" y1="850" x2="505" y2="728"><stop offset="0" stop-color="#3b3c42" /><stop offset="0.3" stop-color="#26272b" /><stop offset="1" stop-color="#101114" /></linearGradient>
        <!-- the thumb melts into the palm: no seam at its base -->
        <linearGradient id="thumb-fade" gradientUnits="userSpaceOnUse" x1="350" y1="530" x2="325" y2="650"><stop offset="0" stop-color="#fff" /><stop offset="1" stop-color="#000" /></linearGradient>
        <mask id="thumb-mask" maskUnits="userSpaceOnUse" x="280" y="180" width="200" height="520"><rect x="280" y="180" width="200" height="520" fill="url(#thumb-fade)" /></mask>
        <filter id="skin-soft" filterUnits="userSpaceOnUse" x="0" y="150" width="620" height="760"><feGaussianBlur stdDeviation="8" /></filter>
        <filter id="skin-mid" filterUnits="userSpaceOnUse" x="0" y="150" width="620" height="760"><feGaussianBlur stdDeviation="3.5" /></filter>
        <filter id="skin-fine" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" /></filter>
        <clipPath id="arm-clip"><path :d="ARM" /></clipPath>
        <clipPath id="thumb-clip"><path :d="THUMB" /></clipPath>
        <clipPath id="tip-clip"><path :d="TIP" /></clipPath>
        <g id="hand-thumb">
          <path :d="THUMB" fill="url(#skin-thumb)" />
          <g clip-path="url(#thumb-clip)">
            <!-- the side turned from the light, one soft plane; the pad pressed to the frame -->
            <path d="M366 200 C372 262 370 300 384 336 C402 384 420 420 422 480 C424 540 416 580 408 640 L520 640 L520 200 Z" fill="#a8674b" opacity="0.26" filter="url(#skin-mid)" />
            <path d="M294 200 C292 300 302 360 304 400 L296 700" fill="none" stroke="#a8674b" stroke-width="10" opacity="0.4" filter="url(#skin-mid)" />
            <!-- the knuckle's creases -->
            <path d="M340 318 C350 313 362 313 371 316 M343 326 C353 322 363 322 371 325" fill="none" stroke="#a8674b" stroke-width="1.3" stroke-linecap="round" opacity="0.4" />
          </g>
          <path d="M335 226 C345 220 356 224 360 236 C364 250 365 262 362 272 C354 277 345 276 340 270 C335 256 332 240 335 226 Z" fill="url(#nail)" />
        </g>
      </defs>
      <path :d="ARM" fill="url(#skin-arm)" />
      <g clip-path="url(#arm-clip)">
        <!-- the phone's shade on the palm -->
        <path d="M60 600 L300 600 L316 640 L290 660 L60 668 Z" fill="#7d432d" opacity="0.3" filter="url(#skin-soft)" />
        <!-- the ball of the thumb's lower edge, then the fold of the wrist -->
        <path d="M318 652 C336 684 388 694 436 640" fill="none" stroke="#a8674b" stroke-width="10" stroke-linecap="round" opacity="0.3" filter="url(#skin-soft)" />
        <path d="M300 754 C350 744 402 716 442 676" fill="none" stroke="#a8674b" stroke-width="2.5" stroke-linecap="round" opacity="0.32" filter="url(#skin-fine)" />
      </g>
      <g transform="translate(9 17)">
        <path d="M266 818 C338 812 428 764 473 697 L491 727 C444 796 356 846 285 850 Z" fill="url(#band)" />
        <path d="M268 821 C340 814 429 767 473 701" fill="none" stroke="#fff" stroke-width="1.4" opacity="0.16" />
      </g>
      <use href="#hand-thumb" mask="url(#thumb-mask)" />
      <!-- the fingers coming from behind the phone, in its shade; their tips are in front -->
      <path v-for="t in TIPS" :key="t.y" :d="FINGER" :transform="place(t)" fill="url(#skin-finger)" />
    </template>
    <template v-else>
      <use href="#hand-thumb" mask="url(#thumb-mask)" />
      <g v-for="t in TIPS" :key="t.y" :transform="place(t)">
        <path :d="TIP" fill="url(#skin-tip)" />
        <g clip-path="url(#tip-clip)">
          <path d="M-32 26 C-14 28 0 18 6 2 L24 40 L-30 50 Z" fill="#a8674b" opacity="0.32" filter="url(#skin-fine)" />
          <path d="M5 -30 C9 -10 9 10 5 30" fill="none" stroke="#a8674b" stroke-width="6" opacity="0.4" filter="url(#skin-fine)" />
          <path d="M-31 -14 C-25 -20 -22 -8 -24 6 C-26 16 -31 18 -36 14 L-42 -8 Z" fill="url(#nail)" />
        </g>
      </g>
    </template>
  </svg>
</template>

<script setup>
defineProps({ part: { type: String, default: 'back' } });

// each half's own box [x, y, w, h], round all it draws: under the room's light
// (a filter) Safari cuts off what overflows the svg.
// shortcut: the arm's box ends at y = 1280, enough for windows 1700px tall; grow it past that
const BOX = { back: [-60, 180, 870, 1100], front: [-60, 180, 520, 520] };
const boxStyle = ([x, y, w, h]) => ({ left: `${x / 3}%`, top: `${y / 6.5}%`, width: `${w / 3}%`, height: `${h / 6.5}%` });

// the palm's heel, the wrist and the arm, on past the foot of any window
const ARM = 'M96 560 L96 640 C112 690 168 728 214 752 C244 770 262 806 286 850 L860 1900 L1160 1900 L520 780 C478 706 446 660 440 590 C438 540 420 500 380 480 Z';
// from its tip on the frame's right edge down into the ball of the hand
const THUMB = 'M300 262 C296 232 306 208 329 206 C352 204 366 222 370 250 C372 272 374 288 381 308 C388 328 385 342 393 362 C405 394 423 418 431 456 C441 496 444 540 440 600 C436 660 400 690 350 680 C312 672 300 630 300 560 L300 420 C312 400 312 372 306 344 C303 316 301 290 300 262 Z';
// one fingertip pressing on the frame's outer edge (x = 0): it laps 3 of the
// frame's 8 units, so the frame shows between the finger and the screen
const TIP = 'M-5 -27 C1 -22 3 -11 3 0 C3 11 1 21 -5 26 C-11 32 -20 32 -27 26 C-34 19 -37 11 -37 2 C-37 -12 -33 -23 -24 -28 C-17 -32 -10 -31 -5 -27 Z';
// the finger behind it, running in under the phone
const FINGER = 'M24 -29 L-14 -30 C-30 -28 -37 -12 -37 2 C-37 16 -30 29 -16 30 L24 31 Z';
const place = (t) => `translate(0 ${t.y}) rotate(${t.r}) scale(${t.s})`;
const TIPS = [
  { y: 268, r: 5, s: 0.95 },
  { y: 330, r: 2, s: 1.03 },
  { y: 393, r: -2, s: 0.99 },
  { y: 449, r: -6, s: 0.83 }
];
</script>

<style scoped>
.hand {
  position: absolute;
  overflow: visible;
  pointer-events: none;
}

.hand--front {
  z-index: 2; /* over the frame; the back lies under it */
}
</style>

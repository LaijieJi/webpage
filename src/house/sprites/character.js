// Laijie, as the visitor walks him: black hair with a side fringe, the red polo
// from Prague, jeans, white sneakers, and the messenger bag at the hip.
// Head and body come from palette grids; legs, bag and strap are drawn.
import { paintGrid, shade } from '../pixel.js';

export const CHAR = { w: 18, h: 36 };

export const PAL = {
  h: '#1e1a22', H: '#3d3648', f: '#3a3238', s: '#edbf9b', S: '#cf9a7a', e: '#241c22', m: '#a35a4e',
  c: '#d2473f', C: '#a8322e', L: '#ec6e5f', n: '#2a3a6a', p: '#4a5a7a', P: '#36435e', b: '#e4e0d8', B: '#fbfaf6'
};

const TOP = ['......hhhhh.......', '.....hhHHHhhh.....', '....hhHHhhhhhh....', '....hhhhhhhhhh....'];
const TORSO = [
  '...LccccccccccC...', '..LLccccccccccCC..', '..LLcncccccccCCC..', '..ssccccccccccSS..', '..ss.cccccccc.SS..', '..ss.cccccccc.SS..',
  '..ss.cccccccc.SS..', '..ss.CCCCCCCC.SS..', '..SS.pppppppp.SS..', '.....pppppppp.....', '.....pppPPppp.....'
];

export const VIEWS = {
  front: [...TOP,
    '....fhhhhhhshf....', '....fhhhsssssf....', '....fsssssssSf....', '....ssesssessS....', '....ssesssessS....', '....ssssssssSS....',
    '.....sssmmssS.....', '......SsssSS......', '.......SSSS.......', ...TORSO],
  back: [...TOP,
    '....fhhhhhhhhf....', '....fhhhhhhhhf....', '....fhhhhhhhhf....', '....ffhhhhhhff....', '....ffhhhhhhff....', '.....ffffffff.....',
    '.....fssssssf.....', '......SsssSS......', '.......SSSS.......', ...TORSO.map((r) => r.replace('n', 'c'))],
  side: [...TOP.slice(0, 3), '....hhhhhhhhhhh...',
    '....fhhhhhhhhhh...', '....ffhhhhssssh...', '....ffhSssssss....', '....ffSSssssess...', '....ffSsssssess...', '....fsssssssss....',
    '.....sssssssm.....', '......SsssSS......', '.......SSSS.......',
    '.....LccccccC.....', '....LLcccccccC....', '....LcccLLcccC....', '....cccssccccC....', '....cccssccccC....', '....cccssccccC....',
    '....cccssccccC....', '....CCCssCCCCC....', '....pppSSppppp....', '....pppppppppp....', '....pppppppppp....']
};

const STRAP = '#4a3424', BAG = '#b9925e', FLAP = '#93703f', BUCKLE = '#e6c46a';

function bag(p, x, y, w, h) {
  p.rect(x, y, w, h, BAG);
  p.rect(x, y + h - 1, w, 1, shade(BAG, 0.75));
  p.rect(x, y, w, 3, FLAP);
  p.rect(x, y, w, 1, shade(FLAP, 1.2));
  p.px(x + (w >> 1), y + 3, BUCKLE);
}

export function drawCharacter(p, view, step) {
  paintGrid(p, VIEWS[view], PAL);
  if (view === 'side') {
    const leg = (x, off, col, shoe) => {
      for (let y = 24; y < 34; y++) p.rect(x + Math.round((off * (y - 24)) / 9), y, 3, 1, col);
      p.rect(x + off, 34, 4, 2, shoe);
      p.px(x + off + 4, 35, shoe);
      p.rect(x + off, 34, 4, 1, PAL.B);
    };
    const o = step === 1 ? 2 : step === 2 ? -2 : 0;
    leg(6, -o, PAL.P, '#bdb8ae');
    leg(8, o, PAL.p, PAL.b);
    for (let y = 13; y < 18; y++) p.px(10 - (y - 13), y, STRAP);
    bag(p, 1, 18, 6, 6);
    return;
  }
  const leg = (x, lift) => {
    p.rect(x, 24, 3, 10 - lift, PAL.p);
    p.rect(x + 2, 24, 1, 10 - lift, PAL.P);
    p.rect(x - 1, 34 - lift, 4, 2, PAL.b);
    p.rect(x - 1, 34 - lift, 4, 1, PAL.B);
  };
  leg(5, step === 1 ? 1 : 0);
  leg(10, step === 2 ? 1 : 0);
  if (view === 'front') {
    for (let y = 13; y < 20; y++) { p.px(12 - (y - 13), y, STRAP); p.px(13 - (y - 13), y, shade(STRAP, 1.3)); }
    bag(p, 0, 19, 7, 6);
  } else {
    for (let y = 13; y < 20; y++) { p.px(5 + (y - 13), y, STRAP); p.px(4 + (y - 13), y, shade(STRAP, 1.3)); }
    bag(p, 11, 19, 7, 6);
  }
}

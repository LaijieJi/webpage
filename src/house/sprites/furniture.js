// The furniture and keepsakes of the house, drawn pixel by pixel. Each entry
// draws inside its own w×h box; `data` carries what the sprite shows from the
// site's content (how many books, which trips, whether a door is open).
import { seed, shade } from '../pixel.js';

const BOOKS = ['#9c2a2a', '#2f5f7a', '#4a6e46', '#c29a3a', '#3a3554', '#d8cbb0', '#6b3f5c', '#b0612e', '#24383a', '#7d9c8f', '#8a3f3f', '#4f4a7a'];
const WOOD = '#8a5f3c', WOOD_DARK = '#6e4a2f', WOOD_DEEP = '#4a301e';

export const FURNITURE = {
  // One spine per finished book, left to right, top shelf first.
  shelf: {
    w: 58, h: 82,
    draw(p, _ctx, { books = 0 } = {}) {
      p.box(0, 0, 58, 82, WOOD_DARK); p.rect(3, 3, 52, 76, '#3a2618');
      p.dither(3, 3, 3, 76, '#2c1c11'); p.dither(52, 3, 3, 76, '#2c1c11');
      [22, 44, 66, 77].forEach((y) => p.box(2, y, 54, 3, WOOD));
      const r = seed(7);
      let n = 0;
      [21, 43, 65].forEach((bottom) => {
        let x = 5;
        while (n < books) {
          const w = 2 + Math.floor(r() * 3), h = 11 + Math.floor(r() * 7), col = BOOKS[Math.floor(r() * BOOKS.length)];
          if (x + w > 53) break;
          p.rect(x, bottom - h + 1, w, h, col);
          p.rect(x, bottom - h + 4, w, 1, '#d9b768');
          x += w + (r() < 0.12 ? 1 : 0);
          n++;
        }
      });
    }
  },

  armchair: {
    w: 40, h: 40,
    draw(p) {
      p.box(4, 2, 32, 22, '#7a3b3b'); p.rect(8, 5, 24, 1, '#9a5050');
      p.box(2, 20, 36, 10, '#8a4444');
      p.box(0, 14, 7, 16, '#6e3434'); p.box(33, 14, 7, 16, '#6e3434');
      p.rect(4, 30, 3, 10, WOOD_DEEP); p.rect(33, 30, 3, 10, WOOD_DEEP);
    }
  },

  // The journal: an open notebook on a side table by the armchair.
  sideTable: {
    w: 22, h: 26,
    draw(p) {
      p.box(0, 8, 22, 3, WOOD); p.box(9, 11, 4, 13, WOOD_DARK); p.rect(5, 24, 12, 2, WOOD_DEEP);
      p.rect(1, 7, 20, 1, '#3f6e84');
      p.rect(2, 3, 18, 4, '#efe6d0'); p.rect(10, 3, 1, 4, '#b8ad94');
      p.rect(4, 4, 5, 1, '#9a948a'); p.rect(12, 4, 6, 1, '#9a948a'); p.rect(4, 5, 4, 1, '#9a948a'); p.rect(12, 5, 5, 1, '#9a948a');
    }
  },

  frame: {
    w: 36, h: 26,
    draw(p, ctx, { image = null } = {}) {
      p.box(0, 0, 36, 26, '#6e4a2c'); p.rect(1, 1, 34, 1, '#a07448'); p.rect(2, 2, 32, 22, '#efe6d0');
      if (image && ctx.drawImage) {
        // shrink first, so the photo is pixels like everything else
        const k = Object.assign(document.createElement('canvas'), { width: 28, height: 18 });
        k.getContext('2d').drawImage(image, 0, 0, 28, 18);
        ctx.drawImage(k, 4, 4);
      } else p.rect(4, 4, 28, 18, '#8a9aa3');
      p.rect(4, 22, 28, 1, '#d6ccb4');
    }
  },

  // Silver and steel, crossed.
  swords: {
    w: 42, h: 42,
    draw(p) {
      const sword = (x0, dx, blade) => {
        for (let i = 0; i < 26; i++) {
          p.px(x0 + dx * i, 3 + i, shade(blade, 1.2)); p.px(x0 + dx * i + dx, 3 + i, blade); p.px(x0 + dx * i + dx, 4 + i, shade(blade, 0.7));
        }
        const gx = x0 + dx * 26, gy = 29;
        for (let j = -4; j <= 4; j++) { p.px(gx + j, gy - j * dx, '#9c7a40'); p.px(gx + j + 1, gy - j * dx, '#6e5228'); }
        for (let i = 27; i < 33; i++) { p.px(x0 + dx * i, 3 + i, i % 2 ? '#5a4030' : '#3b2a20'); p.px(x0 + dx * i + dx, 3 + i, '#3b2a20'); }
        p.rect(x0 + dx * 33 - (dx < 0 ? 1 : 0), 36, 3, 3, '#c09a50');
      };
      sword(3, 1, '#8a949d');
      sword(38, -1, '#e2e8f0');
    }
  },

  // The drone from the last year of ESO, on a wall shelf.
  droneShelf: {
    w: 40, h: 30,
    draw(p) {
      p.box(0, 22, 40, 4, WOOD); p.rect(4, 26, 3, 4, WOOD_DEEP); p.rect(33, 26, 3, 4, WOOD_DEEP);
      p.rect(4, 11, 8, 1, '#9aa0aa'); p.rect(28, 11, 8, 1, '#9aa0aa');
      // the wooden drone from Technology class: plywood body and arms, plastic props
      p.rect(6, 12, 2, 2, '#3a3842'); p.rect(32, 12, 2, 2, '#3a3842'); p.rect(8, 12, 6, 1, WOOD_DARK); p.rect(26, 12, 6, 1, WOOD_DARK);
      p.box(14, 10, 12, 6, '#b08254'); p.rect(15, 12, 10, 1, '#9a6e44'); p.px(16, 11, '#6fd49a'); p.rect(17, 16, 6, 2, '#3a3842');
      p.rect(15, 16, 1, 6, WOOD_DARK); p.rect(24, 16, 1, 6, WOOD_DARK);
    }
  },

  // The master's: a cork board of notes, nothing legible.
  notesBoard: {
    w: 48, h: 34,
    draw(p) {
      p.box(0, 0, 48, 34, '#6e4a2c'); p.rect(2, 2, 44, 30, '#b8865a'); p.dither(2, 2, 44, 30, '#a87850');
      p.rect(5, 5, 12, 10, '#efe6d0'); p.rect(7, 8, 8, 1, '#9a948a'); p.rect(7, 10, 6, 1, '#9a948a'); p.rect(7, 12, 7, 1, '#9a948a'); p.px(11, 5, '#b02a2a');
      p.rect(21, 4, 9, 9, '#e8d36a'); p.rect(23, 7, 5, 1, '#8a7a30'); p.px(25, 4, '#2f5f7a');
      p.rect(33, 6, 11, 14, '#f4f1e8'); p.line(35, 17, 38, 12, '#2f5f7a'); p.line(38, 12, 42, 15, '#2f5f7a'); p.rect(35, 18, 7, 1, '#9a948a'); p.px(38, 6, '#b02a2a');
      p.rect(6, 19, 16, 10, '#f4f1e8');
      for (let y = 21; y < 28; y += 2) for (let x = 8; x < 21; x += 3) p.px(x, y, '#5a5866');
      p.px(14, 19, '#4a6e46');
    }
  },

  // The trips: one pin per photographed trip.
  mapBoard: {
    w: 60, h: 40,
    draw(p, _ctx, { pins = [] } = {}) {
      p.box(0, 0, 60, 40, '#5a3e26'); p.rect(2, 2, 56, 36, '#a9c3c8');
      [[4, 20, 14, 16], [12, 12, 20, 12], [24, 6, 22, 18], [30, 22, 10, 10], [44, 10, 12, 20], [16, 30, 8, 6]]
        .forEach(([x, y, w, h]) => p.rect(x, y, w, h, '#e6d7aa'));
      p.dither(4, 20, 14, 16, '#d6c595');
      pins.forEach(({ x, y }) => {
        const px = Math.max(3, Math.min(55, Math.round(x))), py = Math.max(3, Math.min(35, Math.round(y)));
        p.rect(px, py, 2, 2, '#c0302a'); p.px(px, py + 2, '#3a2a2a');
      });
    }
  },

  // A wall light over the console in the entrance.
  sconce: {
    w: 10, h: 12,
    draw(p) { p.rect(4, 0, 2, 3, '#8a6a3a'); p.box(1, 3, 8, 7, '#f2dca8'); p.rect(2, 4, 6, 1, '#fff0c8'); p.rect(3, 10, 4, 2, '#8a6a3a'); }
  },

  // A reading lamp on a stand: a fabric shade, a thin brass pole, a round foot.
  floorLamp: {
    w: 14, h: 46,
    draw(p) {
      p.box(2, 0, 10, 9, '#e8d6a8'); p.rect(1, 8, 12, 2, '#d4be8a'); p.rect(3, 1, 8, 1, '#f4e6c0');
      p.rect(6, 10, 2, 33, '#a8884a'); p.rect(7, 10, 1, 33, '#c8a860');
      p.box(2, 43, 10, 3, '#6e5a3a');
    }
  },

  /* ---- the garage ---- */
  // the MX-5 (ND, Soul Red), nose to the right. In 3D it is boxes with these
  // faces; `mx5` is the whole car side-on, for the flat house.
  mx5: {
    w: 108, h: 34,
    draw(p) {
      p.rect(40, 1, 36, 10, '#1e1c22'); p.rect(58, 3, 16, 7, '#3a4a5a'); p.rect(74, 1, 3, 10, '#7e141c');
      p.box(0, 11, 108, 15, '#9e1b24'); p.rect(0, 13, 108, 1, '#c8323a'); p.rect(0, 23, 108, 3, '#6e1218');
      p.rect(104, 15, 4, 2, '#e8e8e0'); p.rect(0, 15, 3, 2, '#ff4a3a');
      [19, 89].forEach((x) => { p.disc(x, 26, 7, '#1a181c'); p.disc(x, 26, 4, '#a8acb4'); p.px(x, 26, '#5a5e66'); });
    }
  },
  mx5Side: {
    w: 108, h: 15,
    draw(p) {
      p.rect(0, 0, 108, 15, '#9e1b24'); p.rect(0, 0, 108, 1, '#7e141c'); p.rect(0, 2, 108, 1, '#c8323a'); p.rect(0, 12, 108, 3, '#6e1218');
      [19, 89].forEach((cx) => { for (let dy = 0; dy < 9; dy++) { const w = Math.floor(Math.sqrt(81 - dy * dy)); p.rect(cx - w, 14 - dy, 2 * w + 1, 1, '#1a1418'); } }); // wheel arches
      p.rect(46, 3, 1, 9, '#7e141c'); p.rect(50, 5, 3, 1, '#3a1418'); p.rect(70, 0, 3, 2, '#7e141c');
      p.rect(104, 4, 4, 2, '#e8e8e0'); p.rect(0, 4, 3, 2, '#ff4a3a');
    }
  },
  mx5Top: {
    w: 108, h: 47,
    draw(p) {
      p.rect(0, 0, 108, 47, '#9e1b24'); p.rect(76, 8, 30, 31, '#a8232c'); p.rect(78, 12, 26, 1, '#c8323a'); p.rect(78, 34, 26, 1, '#c8323a');
      p.rect(14, 6, 1, 35, '#7e141c'); p.rect(0, 0, 108, 2, '#7e141c'); p.rect(0, 45, 108, 2, '#7e141c');
    }
  },
  mx5Front: {
    w: 47, h: 15,
    draw(p) { p.rect(0, 0, 47, 15, '#9e1b24'); p.box(14, 7, 19, 6, '#1a1418'); p.rect(2, 4, 9, 3, '#e8e8e0'); p.rect(36, 4, 9, 3, '#e8e8e0'); p.px(23, 5, '#c8ccd0'); p.rect(0, 13, 47, 2, '#6e1218'); }
  },
  mx5Rear: {
    w: 47, h: 15,
    draw(p) { p.rect(0, 0, 47, 15, '#9e1b24'); p.rect(2, 4, 9, 3, '#ff4a3a'); p.rect(36, 4, 9, 3, '#ff4a3a'); p.rect(17, 8, 13, 4, '#f2efe8'); p.rect(19, 10, 9, 1, '#3a3a40'); p.rect(0, 13, 47, 2, '#6e1218'); p.px(8, 14, '#9a9a98'); p.px(38, 14, '#9a9a98'); }
  },
  cabinSide: {
    w: 36, h: 11,
    draw(p) { p.rect(0, 0, 36, 11, '#1e1c22'); p.rect(16, 3, 18, 8, '#3a4a5a'); p.rect(18, 4, 8, 1, '#5a7088'); p.rect(34, 0, 2, 11, '#7e141c'); }
  },
  cabinFront: {
    w: 37, h: 11,
    draw(p) { p.rect(0, 0, 37, 11, '#7e141c'); p.rect(2, 1, 33, 10, '#4a6078'); p.line(6, 9, 12, 3, '#7a94ac'); }
  },
  cabinRear: {
    w: 37, h: 11,
    draw(p) { p.rect(0, 0, 37, 11, '#1e1c22'); p.rect(10, 3, 17, 4, '#2a3440'); }
  },
  cabinTop: {
    w: 36, h: 37,
    draw(p) { p.rect(0, 0, 36, 37, '#1e1c22'); p.rect(0, 12, 36, 1, '#2a2830'); p.rect(0, 24, 36, 1, '#2a2830'); }
  },
  wheel: {
    w: 15, h: 15,
    draw(p) { p.disc(7, 7, 7, '#1a181c'); p.disc(7, 7, 4, '#a8acb4'); p.rect(7, 3, 1, 9, '#7a7e86'); p.rect(3, 7, 9, 1, '#7a7e86'); p.px(7, 7, '#5a5e66'); }
  },
  // a neighbour's car under a dust cover
  coveredCar: {
    w: 48, h: 31,
    draw(p) { p.box(4, 0, 40, 12, '#7a7c84'); p.box(0, 10, 48, 19, '#6e7078'); p.rect(2, 16, 44, 1, '#5e6068'); p.rect(0, 29, 48, 2, '#4e5058'); }
  },
  // a concrete column, the hazard stripes at its foot
  column: {
    w: 12, h: 86,
    draw(p) {
      p.rect(0, 0, 12, 86, '#b8b4aa'); p.rect(0, 0, 1, 86, '#cfcbc2'); p.rect(11, 0, 1, 86, '#9a968c');
      p.rect(0, 70, 12, 16, '#e0b020'); for (let y = 70; y < 86; y += 4) p.line(0, y + 3, 3, y, '#2a2830'), p.line(6, y + 3, 9, y, '#2a2830');
    }
  },
  // the roller shutter to the ramp
  shutter: {
    w: 60, h: 52,
    draw(p) { p.box(0, 0, 60, 52, '#8a8e94'); for (let y = 3; y < 49; y += 3) p.rect(0, y, 60, 1, '#73777e'); p.rect(0, 0, 60, 2, '#5a5e64'); p.rect(0, 49, 60, 3, '#5a5e64'); p.rect(28, 45, 4, 2, '#3a3e44'); }
  },
  // a strip light hanging from the ceiling
  stripLight: {
    w: 30, h: 6,
    draw(p) { p.rect(3, 0, 1, 2, '#5a5e64'); p.rect(26, 0, 1, 2, '#5a5e64'); p.box(0, 2, 30, 2, '#c8ccd0'); p.rect(1, 4, 28, 2, '#f4f8ff'); }
  },

  /* ---- the kitchen ---- */
  riceCooker: {
    w: 14, h: 14,
    draw(p) {
      p.box(1, 3, 12, 10, '#f2efe8'); p.box(2, 1, 10, 3, '#e2ddd2'); p.rect(6, 0, 2, 1, '#9a948a');
      p.rect(4, 7, 6, 3, '#3a3f48'); p.px(5, 8, '#e04a3a'); p.rect(2, 13, 10, 1, '#9a948a');
    }
  },
  // a bamboo steamer of dumplings, and a maibing on a plate beside it
  steamer: {
    w: 24, h: 14,
    draw(p) {
      p.box(0, 6, 13, 7, '#c9a060'); p.rect(0, 6, 13, 1, '#e0bc7a'); p.rect(1, 9, 11, 1, '#a07c40');
      [[3, 5], [7, 4], [10, 5]].forEach(([x, y]) => { p.disc(x, y, 2, '#f4ecdc'); p.px(x, y - 2, '#dcd2bc'); });
      p.rect(13, 12, 11, 2, '#e8e4dc'); p.box(14, 9, 9, 3, '#d8a24a'); p.px(16, 10, '#7a5a2a'); p.px(19, 10, '#5a7a3a'); p.px(21, 9, '#7a5a2a');
    }
  },
  // Trieste: antipasti and a slice of pizza on a plate, the shot beside it
  triestePlate: {
    w: 22, h: 14,
    draw(p) {
      p.rect(0, 10, 16, 3, '#f2efe8'); p.rect(1, 9, 14, 1, '#fbf8f1');
      p.rect(2, 7, 8, 2, '#e0a040'); p.rect(3, 6, 6, 1, '#c8462e'); p.px(5, 7, '#c8462e');
      p.rect(11, 8, 3, 2, '#b04a4a'); p.rect(10, 7, 2, 1, '#e6d6a0'); p.px(13, 7, '#3a4a2a');
      p.box(18, 6, 4, 7, '#d8e4ec'); p.rect(19, 9, 2, 3, '#e8c060');
    }
  },
  baoBox: {
    w: 16, h: 10,
    draw(p) { p.box(0, 2, 16, 8, '#c8a272'); p.rect(1, 1, 14, 1, '#d8b282'); p.rect(0, 4, 16, 1, '#a88456'); p.rect(6, 5, 4, 3, '#b8322a'); p.px(7, 6, '#f2efe8'); }
  },
  krapfenBox: {
    w: 18, h: 10,
    draw(p) {
      p.box(0, 5, 18, 5, '#f2efe8'); p.rect(0, 7, 18, 1, '#d8d2c4');
      [4, 9, 14].forEach((x) => { p.disc(x, 4, 3, '#c88a44'); p.rect(x - 2, 1, 4, 1, '#f8f4ec'); p.px(x, 4, '#e07a20'); });
    }
  },
  // the counter's cabinet doors, its worktop with the sink under the window,
  // the hob on the stretch down the right
  counterFront: {
    w: 126, h: 22,
    draw(p) {
      p.rect(0, 0, 126, 22, '#ece8de'); p.rect(0, 0, 126, 3, '#b8a588');
      for (let x = 0; x < 120; x += 21) { p.rect(x, 4, 1, 16, '#c9c3b4'); p.rect(x + 9, 6, 4, 1, '#8a8478'); }
      p.rect(0, 20, 126, 2, '#5a554c');
    }
  },
  counterTop: {
    w: 126, h: 16,
    draw(p) { p.rect(0, 0, 126, 16, '#cbb894'); p.box(68, 3, 20, 10, '#b8bcc0'); p.rect(70, 5, 16, 6, '#8a9096'); p.rect(77, 1, 2, 3, '#c8ccd0'); p.rect(0, 15, 126, 1, '#a8956e'); }
  },
  counterSideFront: {
    w: 36, h: 22,
    draw(p) {
      p.rect(0, 0, 36, 22, '#ece8de'); p.rect(0, 0, 36, 3, '#b8a588');
      for (let x = 0; x < 30; x += 18) { p.rect(x, 4, 1, 16, '#c9c3b4'); p.rect(x + 8, 6, 4, 1, '#8a8478'); }
      p.rect(0, 20, 36, 2, '#5a554c');
    }
  },
  counterSideTop: {
    w: 16, h: 36,
    draw(p) { p.rect(0, 0, 16, 36, '#cbb894'); p.box(2, 6, 12, 24, '#2a2830'); p.disc(8, 11, 3, '#4a4850'); p.disc(8, 24, 3, '#4a4850'); p.disc(8, 11, 1, '#2a2830'); p.disc(8, 24, 1, '#2a2830'); }
  },
  // the built-in closet, flush with the wall: the right door ajar, the football inside
  closetFront: {
    w: 40, h: 60,
    draw(p) {
      p.box(0, 0, 40, 60, '#6e4a2c'); p.rect(1, 1, 38, 1, '#8a5f3c');
      p.box(2, 2, 18, 57, '#e9e4da'); p.rect(3, 3, 16, 1, '#f4f0e8'); p.rect(17, 28, 1, 6, '#8a8478');
      p.rect(20, 2, 18, 57, '#2a2420'); p.rect(20, 40, 18, 1, '#4a3a2c'); // inside: a shelf
      p.rect(22, 33, 7, 7, '#6a5a48'); p.rect(30, 35, 6, 5, '#4e6a78');
      p.disc(28, 52, 6, '#f2efe8'); [[26, 49], [30, 53], [25, 54], [31, 49]].forEach(([x, y]) => p.rect(x, y, 2, 2, '#2a2830')); p.px(28, 51, '#2a2830');
      p.box(34, 2, 5, 57, '#e9e4da'); p.rect(35, 28, 1, 6, '#8a8478'); // the door, opened toward you
    }
  },
  fridgeFront: {
    w: 17, h: 50,
    draw(p) {
      p.box(0, 0, 17, 50, '#e4e4e0'); p.rect(0, 16, 17, 1, '#b8b8b4');
      p.rect(2, 8, 1, 6, '#9a9a98'); p.rect(2, 20, 1, 10, '#9a9a98');
      p.rect(9, 24, 3, 3, '#c0302a'); p.rect(6, 30, 2, 3, '#3f6e84'); p.rect(0, 48, 17, 2, '#7a7a78');
    }
  },
  pantryFront: {
    w: 67, h: 58,
    draw(p) {
      p.box(0, 0, 67, 58, '#ece8de'); p.rect(0, 0, 67, 2, '#d8d2c4');
      [0, 22, 44].forEach((x) => { p.rect(x, 2, 1, 54, '#c9c3b4'); p.rect(x + 18, 26, 1, 6, '#8a8478'); });
      p.rect(0, 56, 67, 2, '#5a554c');
    }
  },
  // the lamp hanging over the middle of the kitchen
  pendant: {
    w: 12, h: 30,
    draw(p) { p.rect(5, 0, 1, 20, '#2a2830'); p.box(1, 20, 10, 6, '#3f6a3a'); p.rect(0, 25, 12, 1, '#2f5a2a'); p.rect(2, 24, 8, 1, '#f4e6c0'); p.rect(4, 26, 4, 2, '#fff0c0'); }
  },

  // The console by the door, where the phone stands.
  console: {
    w: 46, h: 30,
    draw(p) {
      p.box(0, 12, 46, 4, '#7a5234'); p.box(2, 16, 3, 14, WOOD_DARK); p.box(41, 16, 3, 14, WOOD_DARK);
      p.rect(4, 24, 38, 2, WOOD_DARK);
    }
  },

  // A white Kallax in the bedroom: the lucky cat and the LEGO bonsai on top;
  // the camera, the keyboard and the organiser box in its three cubes.
  // faces for the furniture built in 3D (the whole sprites above stay for the flat house)
  phoneDial: {
    w: 12, h: 6,
    draw(p) { p.rect(0, 0, 12, 6, '#a4232a'); p.rect(0, 0, 12, 1, '#c8454c'); p.disc(6, 3, 2, '#eadfc4'); p.px(6, 3, '#a4232a'); p.px(4, 2, '#6a1218'); p.px(8, 2, '#6a1218'); }
  },
  kallaxFront: {
    w: 17, h: 41,
    draw(p) {
      p.box(0, 0, 17, 41, '#ece8de');
      [2, 15, 28].forEach((y) => { p.rect(2, y, 13, 11, '#3a3440'); p.rect(2, y, 13, 1, '#2a2530'); });
      p.box(6, 5, 4, 2, '#2c2a30'); p.box(4, 7, 9, 5, '#2c2a30'); p.disc(8, 9, 2, '#3d3b44'); p.px(8, 9, '#4f86a0'); p.px(11, 7, '#c03a3a'); // the camera
      p.box(3, 22, 11, 3, '#2e2e36'); p.dither(4, 22, 9, 1, '#d8d2c4'); p.px(12, 22, '#c0302a'); // the keyboard
      p.box(3, 29, 11, 9, '#8a8478'); p.rect(7, 31, 3, 1, '#5a554c'); // the organiser
    }
  },
  luckyCat: {
    w: 6, h: 8,
    draw(p) { p.box(0, 1, 5, 7, '#f4efe6'); p.px(0, 0, '#f4efe6'); p.px(4, 0, '#f4efe6'); p.rect(5, 1, 1, 3, '#f4efe6'); p.px(1, 3, '#2a2330'); p.px(3, 3, '#2a2330'); p.rect(0, 5, 5, 1, '#c0302a'); p.px(2, 6, '#d4b06a'); }
  },
  bonsai: {
    w: 8, h: 9,
    draw(p) { p.box(0, 0, 8, 4, '#4c7a46'); p.dither(0, 1, 8, 3, '#3d6438'); p.line(4, 6, 3, 4, '#5a3e26'); p.box(1, 6, 7, 3, '#6b4a3a'); }
  },
  drawerFront: {
    w: 24, h: 21,
    draw(p) { p.box(0, 0, 24, 21, '#ece8de'); [5, 10, 15].forEach((y) => p.rect(1, y, 22, 1, '#c9c3b4')); }
  },
  monitorScreen: {
    w: 30, h: 19,
    draw(p) {
      p.box(0, 0, 30, 19, '#2c2a30'); p.rect(2, 2, 26, 14, '#1d2b3a');
      [[4, 4, 12, '#7fb4e0'], [4, 6, 18, '#c9c9d4'], [6, 8, 14, '#6fd49a'], [6, 10, 9, '#c9c9d4'], [4, 12, 16, '#e0c070']].forEach(([x, y, w, c]) => p.rect(x, y, w, 1, c));
    }
  },
  pcFront: {
    w: 18, h: 23,
    draw(p) { p.box(0, 0, 18, 23, '#f2efe8'); p.rect(2, 2, 12, 19, '#b9c9d4'); p.dither(2, 2, 12, 19, '#a9bccb'); p.rect(3, 12, 10, 3, '#2c2a30'); p.disc(8, 6, 2, '#e6eef4'); p.px(8, 6, '#9fb4c4'); p.rect(15, 3, 2, 17, '#d8d2c4'); }
  },
  macScreen: {
    w: 9, h: 7,
    draw(p) { p.box(0, 0, 9, 7, '#b8bcc4'); p.rect(1, 1, 7, 5, '#26303c'); }
  },

  kallax: {
    w: 17, h: 50,
    draw(p) {
      p.box(2, 2, 5, 7, '#f4efe6'); p.px(2, 1, '#f4efe6'); p.px(6, 1, '#f4efe6'); p.rect(7, 2, 1, 3, '#f4efe6');
      p.px(3, 4, '#2a2330'); p.px(5, 4, '#2a2330'); p.rect(2, 6, 5, 1, '#c0302a'); p.px(4, 7, '#d4b06a');
      p.box(9, 0, 8, 4, '#4c7a46'); p.dither(9, 1, 8, 3, '#3d6438'); p.line(13, 6, 12, 4, '#5a3e26'); p.box(10, 6, 7, 3, '#6b4a3a');
      p.box(0, 9, 17, 41, '#ece8de');
      [11, 24, 37].forEach((y) => { p.rect(2, y, 13, 11, '#3a3440'); p.rect(2, y, 13, 1, '#2a2530'); });
      p.box(6, 14, 4, 2, '#2c2a30'); p.box(4, 16, 9, 5, '#2c2a30'); p.disc(8, 18, 2, '#3d3b44'); p.px(8, 18, '#4f86a0'); p.px(11, 16, '#c03a3a');
      p.box(3, 31, 11, 3, '#2e2e36'); p.dither(4, 31, 9, 1, '#d8d2c4'); p.px(12, 31, '#c0302a');
      p.box(3, 38, 11, 9, '#8a8478'); p.rect(7, 40, 3, 1, '#5a554c');
    }
  },

  // The bed in 3D is a low slab: its top seen from above (head end at the top
  // of the image), its sides, and the headboard against the wall. `bed` is the
  // whole thing seen from the foot, for the flat house.
  headboard: {
    w: 58, h: 28,
    draw(p) {
      p.box(0, 0, 58, 28, WOOD); p.box(0, 0, 4, 28, WOOD_DARK); p.box(54, 0, 4, 28, WOOD_DARK);
      p.rect(7, 5, 44, 1, WOOD_DARK); p.grain(7, 8, 44, 14, '#74502f', 8, 4);
    }
  },
  bedTop: {
    w: 58, h: 67,
    draw(p) {
      p.rect(0, 0, 58, 67, '#e9e2d0');
      p.box(5, 3, 21, 10, '#f6f1e4'); p.box(32, 3, 21, 10, '#f6f1e4');
      p.rect(0, 18, 58, 49, '#3f5a7a'); p.rect(0, 18, 58, 2, '#5a7898'); p.dither(1, 22, 56, 44, '#36506e');
      p.rect(0, 18, 1, 49, '#2f4762'); p.rect(57, 18, 1, 49, '#2f4762');
    }
  },
  bedSide: {
    w: 48, h: 12,
    draw(p) {
      p.rect(0, 0, 48, 7, '#36506e'); p.rect(0, 0, 48, 1, '#5a7898'); p.rect(0, 6, 48, 1, '#2f4762');
      p.rect(0, 7, 48, 5, WOOD_DARK); p.rect(0, 7, 48, 1, WOOD);
    }
  },

  // The armchair's seat cushion, seen from above.
  cushion: {
    w: 28, h: 17,
    draw(p) { p.rect(0, 0, 28, 17, '#9a5050'); p.rect(0, 0, 28, 1, '#b06060'); p.rect(14, 1, 1, 15, '#8a4444'); p.dither(1, 12, 26, 4, '#8a4444'); }
  },

  // The nightstand by the bed, a paper lamp on it.
  nightstand: {
    w: 18, h: 28,
    draw(p) {
      p.disc(9, 7, 6, '#e6d6b4'); p.rect(3, 5, 13, 1, '#d2c09a'); p.rect(3, 9, 13, 1, '#d2c09a');
      p.rect(8, 0, 2, 1, '#8a6a3a'); p.rect(7, 13, 4, 2, '#8a6a3a');
      p.box(0, 15, 18, 13, WOOD); p.rect(2, 18, 14, 4, WOOD_DARK); p.px(9, 20, '#d4b06a');
    }
  },

  // My desk: legs on the left, the drawer unit on the right with the PC (a
  // white case, glass side) above it, the 22" monitor and the Mac beside it.
  bedroomDesk: {
    w: 64, h: 52,
    draw(p) {
      p.box(3, 4, 30, 19, '#2c2a30'); p.rect(5, 6, 26, 14, '#1d2b3a');
      [[7, 8, 12, '#7fb4e0'], [7, 10, 18, '#c9c9d4'], [9, 12, 14, '#6fd49a'], [9, 14, 9, '#c9c9d4'], [7, 16, 16, '#e0c070']].forEach(([x, y, w, c]) => p.rect(x, y, w, 1, c));
      p.rect(17, 23, 2, 4, '#2c2a30'); p.box(12, 26, 12, 2, '#3a3845');
      p.box(34, 18, 9, 8, '#b8bcc4'); p.rect(35, 19, 7, 6, '#26303c'); p.box(33, 26, 11, 2, '#c8ccd4');
      p.box(44, 5, 18, 23, '#f2efe8'); p.rect(46, 7, 12, 19, '#b9c9d4'); p.dither(46, 7, 12, 19, '#a9bccb');
      p.rect(47, 17, 10, 3, '#2c2a30'); p.disc(52, 11, 2, '#e6eef4'); p.px(52, 11, '#9fb4c4'); p.rect(59, 8, 2, 17, '#d8d2c4');
      p.box(0, 28, 64, 3, '#e8e2d4');
      p.box(2, 31, 3, 21, '#d8d2c4'); p.rect(7, 31, 2, 19, '#a9a294');
      p.box(40, 31, 24, 21, '#ece8de'); [36, 41, 46].forEach((y) => p.rect(41, y, 22, 1, '#c9c3b4'));
    }
  },

  // The bed, headboard to the wall, seen from its foot: mostly the duvet's top.
  bed: {
    w: 58, h: 46,
    draw(p) {
      p.box(2, 0, 54, 12, WOOD); p.rect(5, 3, 48, 1, WOOD_DARK);
      p.box(1, 9, 56, 30, '#e9e2d0');
      p.box(5, 10, 21, 7, '#f6f1e4'); p.box(32, 10, 21, 7, '#f6f1e4');
      p.box(1, 19, 56, 20, '#3f5a7a'); p.rect(1, 19, 56, 2, '#e9e2d0'); p.rect(1, 21, 56, 1, '#5a7898');
      p.dither(2, 25, 54, 13, '#36506e'); p.rect(28, 22, 1, 16, '#36506e');
      p.box(0, 38, 58, 5, WOOD_DARK); p.box(1, 43, 3, 3, WOOD_DEEP); p.box(54, 43, 3, 3, WOOD_DEEP);
    }
  },

  // Where the bag hangs when he's home.
  coatRack: {
    w: 20, h: 64,
    draw(p) {
      p.disc(10, 4, 2, WOOD); p.rect(9, 6, 2, 52, WOOD_DARK); p.rect(4, 8, 12, 2, WOOD);
      p.box(3, 10, 7, 20, '#36435e'); p.rect(11, 10, 4, 14, '#a4232a');
      p.box(3, 56, 14, 4, WOOD); p.rect(2, 60, 16, 2, WOOD_DEEP);
    }
  },

  door: {
    w: 30, h: 56,
    draw(p, _ctx, { closed = false, front = false } = {}) {
      p.box(0, 0, 30, 56, '#5a3e26');
      if (front) {
        // the way out: a solid door with a small window and a knob
        p.box(3, 3, 24, 53, '#6e3a2a'); p.rect(9, 8, 12, 10, '#2a2238'); p.rect(14, 8, 1, 10, '#6e3a2a'); p.rect(9, 12, 12, 1, '#6e3a2a');
        p.rect(7, 24, 16, 26, '#5e3024'); p.rect(22, 32, 2, 2, '#d4b06a');
        return;
      }
      if (!closed) { p.rect(3, 3, 24, 53, '#120e1c'); p.dither(3, 50, 24, 6, '#2a2238'); return; }
      p.box(3, 3, 24, 53, '#7a5234'); p.rect(6, 7, 18, 16, '#6e4a2f'); p.rect(6, 28, 18, 22, '#6e4a2f');
      p.box(1, 18, 28, 4, '#8a6440'); p.box(1, 36, 28, 4, '#8a6440');
      p.box(8, 24, 14, 7, '#e6d7aa'); p.rect(10, 26, 10, 1, '#7a5c40'); p.rect(10, 28, 7, 1, '#7a5c40');
    }
  },

  // An old red bell phone with a dial: the way to reach him.
  phone: {
    w: 16, h: 12,
    draw(p) {
      p.box(0, 0, 4, 3, '#a4232a'); p.box(12, 0, 4, 3, '#a4232a'); p.rect(3, 1, 10, 2, '#8e1d24');
      p.box(2, 4, 12, 8, '#a4232a'); p.rect(3, 4, 10, 1, '#c8454c');
      p.disc(8, 8, 3, '#eadfc4'); p.disc(8, 8, 1, '#a4232a');
      p.px(6, 6, '#6a1218'); p.px(10, 6, '#6a1218'); p.px(5, 8, '#6a1218'); p.px(11, 8, '#6a1218'); p.px(8, 5, '#6a1218');
    }
  },

  nameplate: {
    w: 16, h: 8,
    draw(p) {
      p.box(0, 0, 16, 8, '#c9a24a');
      p.rect(3, 3, 10, 1, '#5a3e1a'); p.rect(4, 5, 8, 1, '#5a3e1a');
    }
  }
};

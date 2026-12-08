// The furniture and keepsakes of the house, drawn pixel by pixel. Each entry
// draws inside its own w×h box; `data` carries what the sprite shows from the
// site's content (how many books, which trips, whether a door is open).
import { seed, shade } from '../pixel.js';

const BOOKS = ['#9c2a2a', '#2f5f7a', '#4a6e46', '#c29a3a', '#3a3554', '#d8cbb0', '#6b3f5c', '#b0612e', '#24383a', '#7d9c8f', '#8a3f3f', '#4f4a7a'];
const WOOD = '#8a5f3c', WOOD_DARK = '#6e4a2f', WOOD_DEEP = '#4a301e';

export const FURNITURE = {
  desk: {
    w: 72, h: 55,
    draw(p) {
      p.box(14, 4, 31, 24, '#2c2a35'); p.rect(16, 6, 27, 19, '#0f2119');
      const r = seed(3), cols = ['#6fd49a', '#e0c070', '#7fb4e0', '#c9c9d4'];
      for (let y = 8; y < 24; y += 2) p.rect(18 + Math.floor(r() * 3) * 2, y, 4 + Math.floor(r() * 16), 1, cols[Math.floor(r() * 4)]);
      p.rect(16, 6, 27, 1, '#1b3a2c');
      p.rect(27, 28, 4, 4, '#2c2a35'); p.box(22, 31, 15, 2, '#3a3845');
      p.box(60, 30, 8, 2, '#3d5a3f'); p.line(63, 30, 66, 17, '#4c6b4a'); p.line(64, 30, 67, 17, '#3d5a3f'); p.line(66, 17, 59, 11, '#4c6b4a');
      p.box(52, 8, 9, 5, '#56805a'); p.rect(53, 13, 7, 1, '#ffe7a0');
      p.box(47, 26, 5, 6, '#a4232a'); p.px(52, 27, '#a4232a'); p.px(52, 28, '#7a1a20'); p.px(52, 29, '#a4232a');
      p.box(53, 29, 7, 3, '#3f6e84'); p.rect(54, 28, 5, 1, '#e8e0cc');
      p.box(1, 32, 71, 4, WOOD); p.grain(3, 33, 66, 2, '#74502f', 10, 5);
      p.box(4, 36, 4, 19, WOOD_DARK); p.box(64, 36, 4, 19, WOOD_DARK);
      p.box(44, 36, 20, 12, '#7a5234'); p.rect(51, 41, 6, 1, '#d4b06a'); p.rect(51, 42, 6, 1, '#8a6a3a');
    }
  },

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
      p.rect(10, 12, 4, 1, '#3a3842'); p.rect(26, 12, 4, 1, '#3a3842');
      p.box(14, 10, 12, 6, '#2c2a35'); p.px(16, 12, '#6fd49a'); p.rect(18, 16, 4, 2, '#4f86a0');
      p.rect(15, 16, 1, 6, '#2c2a35'); p.rect(24, 16, 1, 6, '#2c2a35');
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

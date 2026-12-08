// What is in the bag: what Laijie carries every day. Each opens a part of the
// site, or nothing - some things are just carried.
import { readingList } from '../../data/books.js';

const next = readingList[0];

export const ITEMS = [
  {
    id: 'headphones', name: 'Headphones', sub: 'in the bag, every day', opens: null, music: true,
    icon: {
      w: 16, h: 16,
      draw(p) {
        p.rect(4, 2, 8, 1, '#3a3842'); p.px(3, 3, '#3a3842'); p.px(12, 3, '#3a3842');
        p.rect(2, 4, 1, 5, '#3a3842'); p.rect(13, 4, 1, 5, '#3a3842'); p.rect(4, 3, 8, 1, '#5a5866');
        p.box(1, 8, 4, 6, '#2c2a32'); p.rect(4, 9, 1, 4, '#8a8698');
        p.box(11, 8, 4, 6, '#2c2a32'); p.rect(11, 9, 1, 4, '#8a8698');
      }
    }
  },
  {
    id: 'ipad', name: 'iPad',
    sub: next ? `for reading on the way. Next up: ${next.title}` : 'for reading on the way',
    opens: '/shelf',
    icon: {
      w: 16, h: 16,
      // a tablet: thick dark bezel, rounded corners, camera dot, a book cover on screen
      draw(p) {
        p.rect(3, 0, 10, 1, '#2a2a32'); p.rect(2, 1, 12, 14, '#2a2a32'); p.rect(3, 15, 10, 1, '#2a2a32');
        p.px(8, 1, '#6a6a76');
        p.rect(4, 3, 8, 11, '#33404e');
        p.rect(5, 4, 6, 9, '#a4232a'); p.rect(5, 6, 6, 1, '#e8c4a0'); p.rect(6, 10, 4, 1, '#f0d0b0'); p.rect(5, 4, 1, 9, '#c0393a');
      }
    }
  },
  {
    id: 'macbook', name: 'MacBook', sub: "work at Wegrant, and the master's", opens: '/projects',
    icon: {
      w: 16, h: 16,
      draw(p) {
        p.box(2, 2, 12, 9, '#b8bcc6'); p.rect(3, 3, 10, 7, '#13221c');
        p.rect(4, 4, 5, 1, '#6fd49a'); p.rect(5, 6, 6, 1, '#e0c070'); p.rect(5, 8, 4, 1, '#7fb4e0');
        p.box(0, 11, 16, 3, '#cfd3dc'); p.rect(6, 11, 4, 1, '#9a9eaa');
      }
    }
  }
];

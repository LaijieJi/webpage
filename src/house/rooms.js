// The house: six rooms, three of them furnished in phase 1.
//
//   ┌────────────┬─────────────┬────────────┐
//   │  STUDY     │   LIVING    │  KITCHEN   │
//   ├─────┬──────┴──────┬──────┴────────────┤
//   │GARAGE│  ENTRANCE  │     BEDROOM       │
//   └─────┴─────────────┴───────────────────┘
//
// A room is w × d units, centred on 0; the back wall is at z = -d/2, the left
// at x = -w/2. Wall things are placed `at` a point along their wall, `y` up.
// Floor things stand at (x, z) and take up `block` [w, d] of floor; a `y` lifts
// one onto a table.
// `opens` is a route; `note` is what a keepsake says when you look at it.
// `window` is where daylight comes in (on the back wall); `lamp` is [x, y, z],
// `lampGlow` where its bulb shows, when that differs.

const room = (id, name, built, w, d, doors, objects = [], decor = [], light = {}) => ({ id, name, built, w, d, doors, objects, decor, ...light });

export const ROOMS = {
  entrance: room('entrance', 'Entrance', true, 10, 7,
    [
      { id: 'to-living', to: 'living', wall: 'back', at: 1.4 },
      { id: 'to-garage', to: 'garage', wall: 'left', at: 1.2 },
      { id: 'to-bedroom', to: 'bedroom', wall: 'right', at: 1.2 }
    ],
    [
      { id: 'nameplate', sprite: 'nameplate', wall: 'back', at: -3.4, y: 1.7, name: 'Laijie Ji', sub: 'who I am', opens: '/me' },
      { id: 'map', sprite: 'mapBoard', wall: 'back', at: -1.0, y: 2.4, name: 'The map', sub: 'one pin per trip', opens: '/photography' },
      { id: 'camera', sprite: 'console', x: 3.4, z: -2.9, block: [1.9, 0.5], name: 'The camera', sub: 'one frame from each trip', opens: '/photography' },
      // stands on the console's right end (its top is 0.75 up)
      { id: 'phone', sprite: 'phone', x: 3.95, z: -2.82, y: 0.75, block: [0.3, 0.2], name: 'The phone', sub: 'leave a message', opens: '/contact' },
      { id: 'coat-rack', sprite: 'coatRack', x: -4.2, z: -2.4, block: [0.8, 0.4], name: 'The coat rack', sub: '', note: "Where the bag hangs when I'm home." }
    ],
    [{ sprite: 'door', wall: 'back', at: -3.4, data: { front: true } }],
    { window: { at: 3.4, y: 2.3 }, lamp: [2.6, 2.4, -2.3] }
  ),

  living: room('living', 'Living room', true, 12, 9,
    [
      { id: 'to-entrance', to: 'entrance', wall: 'front', at: 0 },
      { id: 'to-study', to: 'study', wall: 'left', at: -3.4 },
      { id: 'to-kitchen', to: 'kitchen', wall: 'right', at: -2.0 }
    ],
    [
      { id: 'shelf', sprite: 'shelf', x: 0.4, z: -4.2, block: [2.4, 0.5], name: 'The shelf', sub: (d) => `${d.books} books, room for more`, opens: '/shelf' },
      { id: 'armchair', sprite: 'armchair', x: 2.6, z: -3.7, block: [1.6, 0.7], name: 'The armchair', sub: '', note: 'Where most of the reading happens.' },
      { id: 'journal', sprite: 'sideTable', x: 3.9, z: -3.9, block: [0.9, 0.4], name: 'The journal', sub: 'what I thought of the books, and a few other things', opens: '/blog' },
      { id: 'swords', sprite: 'swords', wall: 'left', at: 2.2, y: 2.3, name: 'Silver and steel', sub: 'The Witcher', opens: '/blog/book-crossroads-of-ravens' },
      { id: 'prague', sprite: 'frame', wall: 'left', at: -0.6, y: 2.4, name: 'Praha', sub: 'July 2026', opens: '/photography/prague' }
    ],
    [],
    { window: { at: -3.6, y: 3.2 }, lamp: [3.2, 2.6, -3.3] }
  ),

  study: room('study', 'Study', true, 10, 7,
    [{ id: 'to-living', to: 'living', wall: 'right', at: 0 }],
    [
      { id: 'desk', sprite: 'desk', x: -2, z: -3.0, block: [3, 0.7], name: 'The desk', sub: "projects and the master's", opens: '/projects' },
      { id: 'notes', sprite: 'notesBoard', wall: 'back', at: -2, y: 3.3, name: 'Notes', sub: '', note: "The master's in AI, Pattern Recognition and Digital Imaging, at the UPV." },
      { id: 'drone', sprite: 'droneShelf', wall: 'back', at: 2.5, y: 2.0, name: 'The drone', sub: '', note: 'A drone I built in my last year of ESO.' }
    ],
    [],
    // the lamp sits on the desk (desk sprite: lamp head at px 55,11 of 72×55)
    { window: { at: 0.4, y: 3.3 }, lamp: [-1.2, 2.2, -2.2], lampGlow: [-1.2, 1.83, -2.95] }
  ),

  kitchen: room('kitchen', 'Kitchen', false, 10, 7, [{ id: 'to-living', to: 'living', wall: 'left', at: 0 }]),
  garage: room('garage', 'Garage', false, 10, 7, [{ id: 'to-entrance', to: 'entrance', wall: 'right', at: 0 }]),
  bedroom: room('bedroom', 'Bedroom', false, 10, 7, [{ id: 'to-entrance', to: 'entrance', wall: 'left', at: 0 }])
};

export const START = { room: 'entrance', x: 0, z: 2 };

// What a sprite shows from the site's content: the books on the shelf, a pin
// per trip, the photo in the frame. `data` = { books, pins, prague }.
export function spriteData(o, data = {}) {
  if (o.id === 'shelf') return { books: data.books ?? 0 };
  if (o.id === 'map') return { pins: data.pins ?? [] };
  if (o.id === 'prague') return { image: data.prague ?? null };
  return o.data || {};
}

export const subOf = (o, data = {}) => (typeof o.sub === 'function' ? o.sub({ books: data.books ?? 0 }) : o.sub);

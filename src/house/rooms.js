// The house: six rooms; the entrance, living room, study and bedroom are furnished.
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
// one onto a table. `decor` is furniture you can't use: on a wall, or on the
// floor (x, z, block), where it still stands in your way. `blocks` builds a
// thing from boxes instead of one flat card ([w, h, d] standing at [dx, y, dz]
// from its spot), for things that need depth; its sprite is still the flat house's.
// `opens` is a route; `note` is what a keepsake says when you look at it.
// `window` is where daylight comes in (on the back wall); `lamp` is [x, y, z],
// `lampGlow` where its bulb shows, when that differs.

// how tall the walls are: one and a half doors, an old flat's high ceiling
export const WALL_H = 3.6;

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
      // stands on the console (its top is 0.75 up)
      { id: 'phone', sprite: 'phone', x: 3.4, z: -2.82, y: 0.75, block: [0.3, 0.2], name: 'The phone', sub: 'leave a message', opens: '/contact' },
      { id: 'coat-rack', sprite: 'coatRack', x: -4.2, z: -2.4, block: [0.8, 0.4], name: 'The coat rack', sub: '', note: "Where the bag hangs when I'm home." }
    ],
    [{ sprite: 'door', wall: 'back', at: -3.4, data: { front: true } }, { sprite: 'console', x: 3.4, z: -2.9, block: [1.9, 0.5] }, { sprite: 'sconce', wall: 'back', at: 3.4, y: 2.25 }],
    // no window: the back wall is the living room's. The light is the sconce over the console.
    { lamp: [3.4, 2.5, -2.5], lampGlow: [3.4, 2.2, -3.4] }
  ),

  living: room('living', 'Living room', true, 12, 9,
    [
      { id: 'to-entrance', to: 'entrance', wall: 'front', at: 0 },
      { id: 'to-study', to: 'study', wall: 'left', at: -3.4 },
      { id: 'to-kitchen', to: 'kitchen', wall: 'right', at: -2.0 }
    ],
    [
      { id: 'shelf', sprite: 'shelf', x: 0.4, z: -4.2, block: [2.4, 0.5], name: 'The shelf', sub: (d) => `${d.books} books, room for more`, opens: '/shelf' },
      {
        id: 'armchair', sprite: 'armchair', x: 2.6, z: -3.7, block: [1.6, 0.9], name: 'The armchair', sub: '', note: 'Where most of the reading happens.',
        // seat, back and arms, so it has depth from any angle
        blocks: [
          { size: [1.16, 0.45, 0.7], at: [0, 0, 0.1], color: '#8a4444', top: 'cushion' },
          { size: [1.6, 1.05, 0.25], at: [0, 0, -0.325], color: '#7a3b3b' },
          { size: [0.22, 0.7, 0.7], at: [-0.69, 0, 0.1], color: '#6e3434' },
          { size: [0.22, 0.7, 0.7], at: [0.69, 0, 0.1], color: '#6e3434' }
        ]
      },
      { id: 'journal', sprite: 'sideTable', x: 3.9, z: -3.9, block: [0.9, 0.4], name: 'The journal', sub: 'what I thought of the books, and a few other things', opens: '/blog' },
      { id: 'swords', sprite: 'swords', wall: 'left', at: 2.2, y: 2.3, name: 'Silver and steel', sub: 'The Witcher', opens: '/blog/book-crossroads-of-ravens' },
      { id: 'prague', sprite: 'frame', wall: 'left', at: -0.6, y: 2.4, name: 'Praha', sub: 'July 2026', opens: '/photography/prague' }
    ],
    // the reading lamp by the armchair and the journal
    [{ sprite: 'floorLamp', x: 4.85, z: -4.0, block: [0.4, 0.4] }],
    { window: { at: -3.6, y: 2.25, view: 'avenue' }, lamp: [4.3, 2.4, -3.2], lampGlow: [4.85, 1.72, -3.95] }
  ),

  study: room('study', 'Study', true, 10, 7,
    [{ id: 'to-living', to: 'living', wall: 'right', at: 0 }],
    [
      { id: 'desk', sprite: 'desk', x: -2, z: -3.0, block: [3, 0.7], name: 'The desk', sub: "projects and the master's", opens: '/projects' },
      { id: 'notes', sprite: 'notesBoard', wall: 'left', at: 0, y: 2.2, name: 'Notes', sub: '', note: "The master's in AI, Pattern Recognition and Digital Imaging, at the UPV." },
      { id: 'drone', sprite: 'droneShelf', wall: 'back', at: 2.5, y: 2.0, name: 'The drone', sub: '', note: 'A wooden drone we built as a team for Technology class. It flew.' }
    ],
    [],
    // the lamp sits on the desk (desk sprite: lamp head at px 55,11 of 72×55)
    { window: { at: 0.4, y: 2.25, view: 'avenue' }, lamp: [-1.2, 2.2, -2.2], lampGlow: [-1.2, 1.83, -2.95] }
  ),

  kitchen: room('kitchen', 'Kitchen', false, 10, 7, [{ id: 'to-living', to: 'living', wall: 'left', at: 0 }]),
  garage: room('garage', 'Garage', false, 10, 7, [{ id: 'to-entrance', to: 'entrance', wall: 'right', at: 0 }]),
  bedroom: room('bedroom', 'Bedroom', true, 10, 7,
    [{ id: 'to-entrance', to: 'entrance', wall: 'left', at: 0 }],
    [
      // a Kallax: the lucky cat and the bonsai on top, the camera in the top cube
      { id: 'camera', sprite: 'kallax', x: -4.2, z: -3.0, block: [0.8, 0.45], name: 'The camera', sub: 'one frame from each trip', opens: '/photography' }
    ],
    [
      { sprite: 'bedroomDesk', x: -2.3, z: -3.15, block: [2.6, 0.6] },
      { sprite: 'headboard', wall: 'back', at: 1.6 },
      { sprite: 'bed', x: 1.6, z: -2.05, block: [2.4, 2.8], blocks: [{ size: [2.4, 0.5, 2.8], at: [0, 0, 0], top: 'bedTop', side: 'bedSide' }] },
      { sprite: 'nightstand', x: 3.15, z: -3.15, block: [0.7, 0.5] }
    ],
    // the paper lamp on the nightstand lights the room at night
    { window: { at: 1.6, y: 2.3, view: 'gallery' }, lamp: [3.15, 2.3, -1.7], lampGlow: [3.15, 0.88, -3.1] }
  )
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

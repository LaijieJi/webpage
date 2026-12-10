// The house: five rooms; the entrance, living room, kitchen and bedroom (which is the study too) are furnished; the garage is next.
//
//                ┌─────────────┬────────────┐
//                │   LIVING    │  KITCHEN   │
//   ┌─────┬───────┬┴───────────┬┴───────────┤
//   │GARAGE│LANDING│  ENTRANCE  │  BEDROOM  │
//   └─────┴───────┴────────────┴───────────┘
//
// It's a flat: the front door opens onto the stairs' landing, behind the
// entrance's back wall beside the living room.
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
      { id: 'to-living', to: 'living', wall: 'back', at: 2.05 },
      // the front door: out, and five minutes down the street to the garage
      { id: 'out', to: 'garage', wall: 'back', at: -2.5, front: true, name: 'Out', sub: 'the garage, five minutes away', via: 'Five minutes down the street.' },
      { id: 'to-bedroom', to: 'bedroom', wall: 'right', at: 1.2 }
    ],
    [
      // built into the wall left of the front door, one door ajar: the football lives in here
      { id: 'closet', sprite: 'closetFront', wall: 'back', at: -4.1, y: 1.23, name: 'The closet', sub: '', note: 'My football lives in here, by the front door.' },
      { id: 'nameplate', sprite: 'nameplate', wall: 'back', at: -1.5, y: 1.6, name: 'Laijie Ji', sub: 'who I am', opens: '/me' },
      { id: 'map', sprite: 'mapBoard', wall: 'back', at: 0.1, y: 2.4, name: 'The map', sub: 'one pin per trip', opens: '/photography' },
      // stands on the console (its top is 0.75 up)
      {
        id: 'phone', sprite: 'phone', x: 3.9, z: -2.85, y: 0.75, block: [0.7, 0.45], name: 'The phone', sub: 'leave a message', opens: '/contact',
        // the body with its dial, the handset in its cradle across the top
        blocks: [
          { size: [0.5, 0.24, 0.38], at: [0, 0, 0], color: '#a4232a', front: 'phoneDial', face: 'pz' },
          { size: [0.64, 0.09, 0.14], at: [0, 0.24, -0.02], color: '#8e1d24' },
          { size: [0.15, 0.09, 0.2], at: [-0.25, 0.3, -0.02], color: '#a4232a' },
          { size: [0.15, 0.09, 0.2], at: [0.25, 0.3, -0.02], color: '#a4232a' }
        ]
      },
      { id: 'coat-rack', sprite: 'coatRack', x: -4.45, z: 0.6, block: [0.8, 0.4], name: 'The coat rack', sub: '', note: "Where the bag hangs when I'm home." }
    ],
    [{
      sprite: 'console', x: 3.9, z: -2.9, block: [1.9, 0.5],
      // the top, four legs, the rail between the front ones
      blocks: [
        { size: [1.9, 0.14, 0.5], at: [0, 0.61, 0], color: '#7a5234' },
        ...[[-0.82, -0.17], [0.82, -0.17], [-0.82, 0.17], [0.82, 0.17]].map(([x, z]) => ({ size: [0.12, 0.61, 0.12], at: [x, 0, z], color: '#6e4a2f' })),
        { size: [1.52, 0.08, 0.05], at: [0, 0.17, 0.17], color: '#6e4a2f' }
      ]
    }, { sprite: 'sconce', wall: 'back', at: 3.9, y: 2.25 }],
    // no window: the back wall is the living room's. The light is the sconce over the console.
    { lamp: [3.9, 2.5, -2.5], lampGlow: [3.9, 2.2, -3.4] }
  ),

  living: room('living', 'Living room', true, 10, 7.5,
    [
      { id: 'to-entrance', to: 'entrance', wall: 'front', at: 0 },
      { id: 'to-kitchen', to: 'kitchen', wall: 'right', at: -1.5 }
    ],
    [
      { id: 'shelf', sprite: 'shelf', x: -0.2, z: -3.45, block: [2.4, 0.5], name: 'The shelf', sub: (d) => `${d.books} books, room for more`, opens: '/shelf' },
      {
        id: 'armchair', sprite: 'armchair', x: 2.0, z: -3.25, block: [1.6, 0.9], name: 'The armchair', sub: '', note: 'Where most of the reading happens.',
        // seat, back and arms, so it has depth from any angle
        blocks: [
          { size: [1.16, 0.45, 0.7], at: [0, 0, 0.1], color: '#8a4444', top: 'cushion' },
          { size: [1.6, 1.05, 0.25], at: [0, 0, -0.325], color: '#7a3b3b' },
          { size: [0.22, 0.7, 0.7], at: [-0.69, 0, 0.1], color: '#6e3434' },
          { size: [0.22, 0.7, 0.7], at: [0.69, 0, 0.1], color: '#6e3434' }
        ]
      },
      { id: 'journal', sprite: 'sideTable', x: 3.3, z: -3.5, block: [0.9, 0.4], name: 'The journal', sub: 'what I thought of the books, and a few other things', opens: '/blog' },
      { id: 'swords', sprite: 'swords', wall: 'left', at: 1.6, y: 2.3, depth: 0.05, name: 'Silver and steel', sub: 'The Witcher', opens: '/blog/book-crossroads-of-ravens' },
      { id: 'prague', sprite: 'frame', wall: 'left', at: -0.3, y: 2.4, depth: 0.08, name: 'Praha', sub: 'July 2026', opens: '/photography/prague' }
    ],
    // the reading lamp by the armchair and the journal
    [{ sprite: 'floorLamp', x: 4.2, z: -3.5, block: [0.4, 0.4] }],
    { window: { at: -3.3, y: 2.25, view: 'avenue' }, lamp: [3.7, 2.3, -2.6], lampGlow: [4.2, 1.72, -3.45] }
  ),

  // as it really is: the counter in an L along the back and down the right to
  // the fridge, the pantry on the left, the door in the front wall
  kitchen: room('kitchen', 'Kitchen', true, 7.5, 5.5,
    [{ id: 'to-living', to: 'living', wall: 'front', at: 0.7 }],
    [
      { id: 'rice', sprite: 'riceCooker', x: -1.15, z: -2.5, y: 0.9, block: [0.6, 0.3], name: 'The rice cooker', sub: '', note: "White rice. Nothing else comes close to how much of it I've eaten." },
      { id: 'steamer', sprite: 'steamer', x: -0.2, z: -2.5, y: 0.9, block: [1.0, 0.3], name: 'Dumplings and maibing', sub: '', note: 'What I ate growing up, and still my favourites.', link: { to: '/me#places', label: "where I'm from" } },
      { id: 'trieste', sprite: 'triestePlate', x: 0.8, z: -2.5, y: 0.9, block: [0.9, 0.3], name: 'Antipasti, pizza and a shot', sub: '', note: "Trieste. The waiter bet me a shot I couldn't finish the antipasti and the pizza. I did.", link: { to: '/photography/trieste', label: 'the photos from Trieste' } },
      { id: 'bao', sprite: 'baoBox', x: 2.6, z: -2.5, y: 0.9, block: [0.7, 0.3], name: 'A box from Mama Bao', sub: '', note: 'Our old reliable in Munich. We kept going back because it never let us down.', link: { to: '/blog/a-year-since-munich', label: 'A year since Munich' } },
      { id: 'krapfen', sprite: 'krapfenBox', x: 3.35, z: -2.5, y: 0.9, block: [0.75, 0.3], name: 'Krapfen', sub: '', note: 'Krapfen, first tried in Munich. I went looking for them again in Vienna.', link: { to: '/photography/vienna-schneeberg', label: 'the photos from Vienna' } }
    ],
    [
      { sprite: 'counterFront', x: 1.125, z: -2.425, block: [5.25, 0.65], blocks: [{ size: [5.25, 0.9, 0.65], at: [0, 0, 0], color: '#e9e4da', top: 'counterTop', front: 'counterFront', face: 'pz' }] },
      { sprite: 'counterSideFront', x: 3.425, z: -1.35, block: [0.65, 1.5], blocks: [{ size: [0.65, 0.9, 1.5], at: [0, 0, 0], color: '#e9e4da', top: 'counterSideTop', front: 'counterSideFront', face: 'nx' }] },
      { sprite: 'fridgeFront', x: 3.4, z: -0.25, block: [0.7, 0.7], blocks: [{ size: [0.7, 2.1, 0.7], at: [0, 0, 0], color: '#dcdcd8', front: 'fridgeFront', face: 'nx' }] },
      { sprite: 'pantryFront', x: -3.45, z: 1.1, block: [0.6, 2.8], blocks: [{ size: [0.6, 2.4, 2.8], at: [0, 0, 0], color: '#e9e4da', front: 'pantryFront', face: 'px' }] },
      { sprite: 'pendant', x: 0.6, z: -0.8, y: 2.3 } // hangs from the ceiling over the middle
    ],
    { window: { at: 1.8, y: 2.35, view: 'gallery' }, lamp: [0.6, 2.0, -0.2], lampGlow: [0.6, 2.45, -0.75] }
  ),
  // the building's garage, down the street: concrete, columns, strip lights,
  // a neighbour's car under its cover, and the MX-5 in its bay
  garage: room('garage', 'Garage', true, 10, 7,
    [{ id: 'home', to: 'entrance', wall: 'left', at: 1.6, front: true, name: 'Home', sub: 'five minutes back up the street', via: 'Five minutes back up the street.' }],
    [
      {
        id: 'mx5', sprite: 'mx5', x: 0.6, z: -2.2, block: [4.6, 2.1], name: 'The MX-5', sub: 'out once a week, wherever I feel like', opens: '/blog/a-miata-of-my-own',
        // nose to the right: body, cabin with its soft top, four wheels
        blocks: [
          { size: [4.5, 0.62, 1.95], at: [0, 0.12, 0], color: '#9e1b24', side: 'mx5Side', top: 'mx5Top', faces: { px: 'mx5Front', nx: 'mx5Rear' } },
          { size: [1.5, 0.46, 1.55], at: [-0.3, 0.74, 0], color: '#1e1c22', side: 'cabinSide', top: 'cabinTop', faces: { px: 'cabinFront', nx: 'cabinRear' } },
          ...[[-1.45, -0.87], [-1.45, 0.87], [1.45, -0.87], [1.45, 0.87]].map(([x, z]) => ({ size: [0.62, 0.62, 0.22], at: [x, 0, z], color: '#1a181c', faces: { pz: 'wheel', nz: 'wheel' } }))
        ]
      }
    ],
    [
      { sprite: 'coveredCar', x: -3.7, z: -1.5, block: [2.0, 4.0], blocks: [{ size: [1.9, 0.8, 4.0], at: [0, 0, 0], color: '#6e7078' }, { size: [1.6, 0.5, 2.0], at: [0, 0.8, 0.3], color: '#7a7c84' }] },
      { sprite: 'column', x: -2.25, z: -3.15, block: [0.5, 0.5], blocks: [{ size: [0.5, 3.6, 0.5], at: [0, 0, 0], color: '#b8b4aa', side: 'column' }] },
      { sprite: 'column', x: 3.55, z: -3.15, block: [0.5, 0.5], blocks: [{ size: [0.5, 3.6, 0.5], at: [0, 0, 0], color: '#b8b4aa', side: 'column' }] },
      { sprite: 'shutter', wall: 'right', at: -0.8 },
      { sprite: 'stripLight', x: 0.6, z: -1.6, y: 3.3 },
      { sprite: 'stripLight', x: -3.4, z: 0.2, y: 3.3 }
    ],
    { lamp: [0.6, 3.0, -1.0], lampGlow: [0.6, 3.38, -1.55], lampColor: '#dfe8ff', underground: true, style: 'garage', bays: [[-1.9, 3.1, -0.95], [-4.9, -2.5, 0.7]] }
  ),
  bedroom: room('bedroom', 'Bedroom', true, 10, 7,
    [{ id: 'to-entrance', to: 'entrance', wall: 'left', at: 0 }],
    [
      // a Kallax: the lucky cat and the bonsai on top, the camera in the top cube
      {
        id: 'camera', sprite: 'kallax', x: -4.2, z: -3.05, block: [0.8, 0.45], name: 'The camera', sub: 'one frame from each trip', opens: '/photography',
        // the shelf, the camera in its top cube; on top, the LEGO lucky cat and bonsai
        blocks: [
          { size: [0.71, 1.71, 0.4], at: [0, 0, 0], color: '#ece8de', front: 'kallaxFront', face: 'pz' },
          { size: [0.25, 0.33, 0.18], at: [-0.17, 1.71, 0.02], color: '#f4efe6', front: 'luckyCat', face: 'pz' },
          { size: [0.33, 0.37, 0.26], at: [0.16, 1.71, -0.02], color: '#4c7a46', front: 'bonsai', face: 'pz' }
        ]
      },
      // the bedroom is the study too: the desk, the master's notes, the drone
      {
        id: 'desk', sprite: 'bedroomDesk', x: -2.3, z: -3.15, block: [2.7, 0.65], name: 'The desk', sub: "projects and the master's", opens: '/projects',
        // legs on the left, the drawer unit on the right; on top the monitor, the Mac and the PC
        blocks: [
          { size: [2.67, 0.12, 0.62], at: [0, 0.88, 0], color: '#e8e2d4' },
          { size: [0.1, 0.88, 0.1], at: [-1.22, 0, -0.22], color: '#d8d2c4' },
          { size: [0.1, 0.88, 0.1], at: [-1.22, 0, 0.22], color: '#d8d2c4' },
          { size: [1.0, 0.88, 0.58], at: [0.82, 0, 0], color: '#ece8de', front: 'drawerFront', face: 'pz' },
          { size: [1.25, 0.79, 0.06], at: [-0.6, 1.24, -0.14], color: '#2c2a30', front: 'monitorScreen', face: 'pz' },
          { size: [0.08, 0.24, 0.06], at: [-0.6, 1.0, -0.18], color: '#2c2a30' },
          { size: [0.5, 0.04, 0.22], at: [-0.6, 1.0, -0.12], color: '#3a3845' },
          { size: [0.46, 0.03, 0.3], at: [0.22, 1.0, 0.1], color: '#c8ccd4' },
          { size: [0.38, 0.29, 0.03], at: [0.22, 1.03, -0.04], color: '#b8bcc4', front: 'macScreen', face: 'pz' },
          { size: [0.75, 0.96, 0.5], at: [0.9, 1.0, -0.04], color: '#f2efe8', front: 'pcFront', face: 'pz' }
        ]
      },
      { id: 'notes', sprite: 'notesBoard', wall: 'right', at: -1.4, y: 2.2, depth: 0.08, name: 'Notes', sub: '', note: "The master's in AI, Pattern Recognition and Digital Imaging, at the UPV." },
      { id: 'drone', sprite: 'droneShelf', wall: 'right', at: 1.4, y: 2.0, depth: 0.3, ledge: 22, name: 'The drone', sub: '', note: 'A wooden drone we built as a team for Technology class. It flew.' }
    ],
    [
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

// What using an object does: open its page; or show its note, and if the
// note links somewhere, open that when used again while the note shows.
export function actionFor(o, showing) {
  if (o.opens) return { open: o.opens };
  if (o.link && showing === o.id) return { open: o.link.to };
  return { show: { id: o.id, name: o.name, sub: o.note || o.sub, more: o.link ? `E again: ${o.link.label}` : '' } };
}

// What a door says: where it goes, or that the room isn't ready.
export function doorLabel(d) {
  const to = ROOMS[d.to];
  if (!to.built) return { name: to.name, sub: 'Still being furnished' };
  return { name: d.name ?? `To the ${to.name.toLowerCase()}`, sub: d.sub ?? to.name };
}

export const subOf = (o, data = {}) => (typeof o.sub === 'function' ? o.sub({ books: data.books ?? 0 }) : o.sub);

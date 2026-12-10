// The house in WebGL: one room at a time, pixel sprites standing in a 3D box,
// lit by the real sky over Valencia. Client only - import it lazily.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { U, makeSprite, pen, shade, seed } from './pixel.js';
import { FURNITURE } from './sprites/furniture.js';
import { CHAR, drawCharacter } from './sprites/character.js';
import { ROOMS, WALL_H, spriteData, doorLabel, subOf as subFor } from './rooms.js';
import { move, nearest, interactPoint, facingFor } from './walk.js';
import { houseLightAt, dustIn, lightIn } from './light.js';
import { cameraFor } from './camera.js';
import { VIEWS, layerRect, tintFor } from './views.js';

const LIGHT_DIR = new THREE.Vector3(-0.5, -1, 0.9); // daylight falls from the back wall toward the camera
const canvas2d = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

function pixelTexture(k) {
  const t = new THREE.CanvasTexture(k);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  return t;
}

function painted(wu, hu, draw) {
  const k = canvas2d(Math.round(wu * U), Math.round(hu * U));
  draw(pen(k.getContext('2d')), k.getContext('2d'));
  return pixelTexture(k);
}

/* ---- room surfaces ---- */
function floorTexture(w, d, room = {}) {
  if (room.style === 'garage') return concreteTexture(w, d, room.bays || []);
  return painted(w, d, (g) => {
    const r = seed(11), cols = ['#6a4630', '#724c34', '#653f2b', '#6e4932'];
    for (let y = 0, row = 0; y < d * U; y += 12, row++) {
      let x = -Math.floor(r() * 60);
      while (x < w * U) {
        const len = 50 + Math.floor(r() * 50), col = cols[Math.floor(r() * 4)];
        g.rect(x, y, len, 12, col); g.rect(x, y, len, 1, shade(col, 1.28)); g.rect(x, y + 11, len, 1, '#3a2417');
        g.grain(Math.max(0, x + 2), y + 2, len - 8, 8, shade(col, 0.84), 4, row * 31 + x);
        if (r() < 0.25) g.rect(x + 10 + Math.floor(r() * (len - 20)), y + 4 + Math.floor(r() * 4), 2, 1, '#4a2e1c');
        g.rect(x + len - 1, y, 1, 12, '#3a2417');
        x += len;
      }
    }
  });
}

// the garage floor: concrete, its bays painted in yellow ([x0, x1, z of the front line])
function concreteTexture(w, d, bays) {
  return painted(w, d, (g) => {
    const r = seed(17);
    g.rect(0, 0, w * U, d * U, '#6e6c68'); g.dither(0, 0, w * U, d * U, '#686662');
    for (let i = 0; i < w * d * 6; i++) g.px(Math.floor(r() * w * U), Math.floor(r() * d * U), r() < 0.5 ? '#7a7874' : '#5e5c58');
    const X = (x) => Math.round((x + w / 2) * U), Z = (z) => Math.round((z + d / 2) * U);
    bays.forEach(([x0, x1, zf]) => { g.rect(X(x0), 0, 2, Z(zf), '#d8b030'); g.rect(X(x1), 0, 2, Z(zf), '#d8b030'); g.rect(X(x0), Z(zf), X(x1) - X(x0) + 2, 2, '#d8b030'); });
  });
}

// the garage walls: painted plaster, a darker band below with a yellow line
function garageWallTexture(w) {
  return painted(w, WALL_H, (g) => {
    const H = WALL_H * U, band = 30, r = seed(23);
    g.rect(0, 0, w * U, H, '#cfcac0'); g.dither(0, H - band - 40, w * U, 40, '#c6c1b6');
    for (let i = 0; i < w * 8; i++) g.px(Math.floor(r() * w * U), Math.floor(r() * (H - band)), '#bdb8ac');
    g.rect(0, H - band, w * U, band, '#4e6a78'); g.rect(0, H - band - 3, w * U, 3, '#d8b030');
  });
}

function wallTexture(w, win, style) {
  if (style === 'garage') return garageWallTexture(w);
  return painted(w, WALL_H, (g, ctx) => {
    const H = WALL_H * U, top = H - 34; // the wainscot is 34 px tall whatever the wall
    g.rect(0, 0, w * U, top, '#384360');
    for (let y = 4; y < top; y += 8) for (let x = (y / 8) % 2 * 4; x < w * U; x += 8) {
      g.px(x, y, '#4a587a'); g.px(x - 1, y + 1, '#414e6c'); g.px(x + 1, y + 1, '#414e6c'); g.px(x, y + 2, '#4a587a');
    }
    g.rect(0, top - 2, w * U, 4, '#8a6440'); g.rect(0, top - 2, w * U, 1, '#b08656'); g.rect(0, top + 1, w * U, 1, '#4a301e');
    g.rect(0, top + 2, w * U, H - top - 2, '#563a27');
    for (let x = 3; x < w * U - 18; x += 24) {
      g.rect(x, top + 6, 18, 20, '#4c3222'); g.rect(x, top + 6, 18, 1, '#3a2417'); g.rect(x, top + 6, 1, 20, '#3a2417');
      g.rect(x, top + 25, 18, 1, '#6e4c34'); g.rect(x + 17, top + 6, 1, 20, '#6e4c34');
    }
    g.rect(0, H - 4, w * U, 4, '#3a2417');
    if (win) {
      const cx = Math.round((win.at + w / 2) * U), cy = Math.round((WALL_H - win.y) * U);
      ctx.clearRect(cx - Math.round(0.85 * U), cy - Math.round(0.75 * U), Math.round(1.7 * U), Math.round(1.5 * U)); // the hole; the frame is built in 3D
    }
  });
}

function halo(color, size, strength) {
  const k = canvas2d(64, 64), c = k.getContext('2d'), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,.7)'); gr.addColorStop(0.3, 'rgba(255,255,255,.22)'); gr.addColorStop(0.65, 'rgba(255,255,255,.06)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(k), color: new THREE.Color(color).multiplyScalar(strength), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  s.scale.set(size, size, 1);
  return s;
}

function quad(points, material) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points.flatMap((v) => v.toArray()), 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  return new THREE.Mesh(geo, material);
}

/* ---- sprites as standing cards ---- */
function card(canvas, bottom) {
  const tex = pixelTexture(canvas);
  const W = canvas.width / U, H = canvas.height / U;
  const geo = new THREE.PlaneGeometry(W, H);
  if (bottom) geo.translate(0, H / 2 - 1 / U, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, emissive: '#ffffff', emissiveIntensity: 0 }));
  m.castShadow = m.receiveShadow = true;
  m.userData.H = H;
  return m;
}

// Hung on a side wall a flat card is seen almost edge-on; `depth` gives it
// its real thickness: the same sprite repeated out from the wall, darker
// behind, so the edge has the object's own colours (and its gaps).
function thick(m, depth) {
  const g = new THREE.Group(), n = Math.max(2, Math.round(depth * U * 2) + 1); // two per pixel, or the edge shows stripes
  for (let i = 0; i < n - 1; i++) {
    const layer = new THREE.Mesh(m.geometry, m.material.clone());
    layer.material.color.multiplyScalar(0.62);
    layer.position.z = (i * depth) / (n - 1);
    g.add(layer);
  }
  m.position.z = depth;
  g.add(m);
  g.userData.H = m.userData.H;
  return g;
}

// A shelf: the board (sprite rows from `ledge` down) sticks out `depth`; what
// stands on it keeps its own thickness and sits in the middle of the board.
function onShelf(canvas, depth, ledge) {
  const cut = (y0, y1) => { const c = document.createElement('canvas'); c.width = canvas.width; c.height = y1 - y0; c.getContext('2d').drawImage(canvas, 0, -y0); return c; };
  const h = canvas.height, H = h / U, g = new THREE.Group();
  const board = thick(card(cut(ledge, h)), depth), thing = thick(card(cut(0, ledge)), 0.08);
  board.position.y = H / 2 - (ledge + h) / 2 / U;
  thing.position.set(0, H / 2 - ledge / 2 / U, depth / 2 - 0.04);
  g.add(board, thing);
  g.userData.H = H;
  return g;
}

const LAMPS = new Set(['floorLamp', 'sconce', 'pendant', 'nightstand', 'stripLight']);

function placeOnWall(m, room, wall, at, y) {
  // flat on the wall its shadow can't be seen, and it would only stripe itself (shadow acne)
  m.castShadow = false;
  if (wall === 'back') { m.position.set(at, y, -room.d / 2 + 0.03); }
  else if (wall === 'left') { m.rotation.y = Math.PI / 2; m.position.set(-room.w / 2 + 0.03, y, at); }
  else if (wall === 'right') { m.rotation.y = -Math.PI / 2; m.position.set(room.w / 2 - 0.03, y, at); }
}

export function createHouse(canvas, opts) {
  const { tier, reducedMotion, data = {}, onNear = () => {}, onOpen = () => {}, onLook = () => {}, onRoom = () => {}, onSpot = () => {}, onLost = () => {}, onVia = () => {}, now = () => new Date() } = opts;
  const full = tier === 'full';

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(full ? Math.min(devicePixelRatio, 1.5) : 1); // past 1.5 the cost grows faster than the sharpness
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // shadows are redrawn only when something casting one moves (see frame): the lamp's alone costs six renders
  renderer.shadowMap.autoUpdate = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#120f1c');
  scene.fog = new THREE.Fog('#120f1c', 20, 40);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

  const ambient = new THREE.AmbientLight('#615a86', 0.8);
  const hemi = new THREE.HemisphereLight('#8f9fd8', '#3a2414', 0.6);
  // linear falloff: the lamp's light spreads softly through the room instead of a hot spot by the bulb
  const lamp = new THREE.PointLight('#ffb35c', 12, 12, 1);
  lamp.castShadow = full;
  lamp.shadow.normalBias = 0.03; // without it, cards near the lamp stripe themselves
  const sun = new THREE.DirectionalLight('#ff9a5a', 1.5);
  sun.castShadow = true;
  const shadow = full ? 1024 : 512;
  sun.shadow.mapSize.set(shadow, shadow);
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
  const fill = new THREE.DirectionalLight('#9fb0ff', 0.75);
  fill.position.set(0, 4, 12);
  scene.add(ambient, hemi, lamp, sun, sun.target, fill);

  let composer = null, bloom = null;
  if (full) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.4, 0.7, 0.86));
    composer.addPass(new OutputPass());
  }

  // the visitor
  const frames = Object.fromEntries(['front', 'back', 'side'].map((v) => [v, [0, 1, 2].map((s) => pixelTexture(makeSprite(CHAR.w, CHAR.h, (p) => drawCharacter(p, v, s))))]));
  const me = card(makeSprite(CHAR.w, CHAR.h, (p) => drawCharacter(p, 'front', 0)), true);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.35, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2;
  blob.scale.set(1, 0.55, 1);
  scene.add(me, blob);

  let room = null, group = null, items = [], view = [], shaft = [], dust = null, dustSeed = [], lampHalo = null;
  let pos = { x: 0, z: 0 }, facing = { view: 'front', flip: false }, dir = { x: 0, z: 0 }, target = null, targetItem = null;
  let near = null, paused = false, drawn = false, ringUntil = 0, shadowsStale = true, lastTex = null, lastTurn = 0, walkT = 0, lastSpot = 0, light = null, lightAt = 0, first = true, raf = 0, last = performance.now();
  const look = new THREE.Vector3(), goal = new THREE.Vector3(), aim = new THREE.Vector3();
  let framesSeen = 0, lastDraw = 0;

  const disposeGroup = () => {
    if (!group) return;
    // materials are not disposed: that would drop their compiled shaders, recompiled at every door; they hold no GPU memory
    group.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => m.map?.dispose()); });
    scene.remove(group);
  };

  const dataFor = (o) => spriteData(o, data);
  const subOf = (o) => subFor(o, data);

  // a thing built from boxes, for depth: each box's top and sides a sprite or a colour
  const texOf = (s) => {
    const { w, h, draw } = FURNITURE[s], t = pixelTexture(makeSprite(w, h, (p, c) => draw(p, c)));
    t.repeat.set(w / (w + 2), h / (h + 2)); t.offset.set(1 / (w + 2), 1 / (h + 2)); // a face shows the sprite, not makeSprite's 1px border
    return t;
  };
  function blocksOf(o) {
    const g = new THREE.Group();
    o.blocks.forEach(({ size: [w, h, d], at: [dx, y, dz], color = '#ffffff', top, side, front, face, faces: each = {} }) => {
      const mat = (s) => new THREE.MeshStandardMaterial({ map: s ? texOf(s) : null, color: s ? '#ffffff' : color, roughness: 1, emissive: '#ffffff', emissiveIntensity: 0, alphaTest: s ? 0.5 : 0 }); // a sprite may cut its corners (the wheels)
      const sides = mat(side), lid = top ? mat(top) : sides, faces = [sides, sides, lid, sides, sides, sides];
      const at = { px: 0, nx: 1, py: 2, pz: 4, nz: 5 };
      if (front) faces[at[face]] = mat(front); // the side that faces the room
      Object.entries(each).forEach(([k, sprite]) => { faces[at[k]] = mat(sprite); }); // a sprite for a given side
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), faces);
      m.position.set(o.x + dx, (o.y || 0) + y + h / 2, o.z + dz);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    });
    return g;
  }

  // the window as a hole in the wall: the sky a little behind it, the reveals,
  // a frame and sill that stand out from the wall, the cross of the glazing bars
  function windowOf({ at, y }, d) {
    const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#7a5234', roughness: 1 });
    const reveal = new THREE.MeshStandardMaterial({ color: '#4a3a52', roughness: 1 });
    const box = (w, h, dd, x, yy, z, mat = wood) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), mat); m.position.set(x, yy, z); m.castShadow = m.receiveShadow = true; g.add(m); };
    const wall = -d / 2, W = 1.7, H = 1.5, R = 0.18; // R: how deep the wall is
    box(0.02, H, R, at - W / 2, y, wall - R / 2, reveal); box(0.02, H, R, at + W / 2, y, wall - R / 2, reveal);
    box(W, 0.02, R, at, y + H / 2, wall - R / 2, reveal); box(W, 0.02, R, at, y - H / 2, wall - R / 2, reveal);
    box(W + 0.24, 0.12, 0.08, at, y + H / 2 + 0.06, wall + 0.04); // head
    box(0.12, H, 0.08, at - W / 2 - 0.06, y, wall + 0.04); box(0.12, H, 0.08, at + W / 2 + 0.06, y, wall + 0.04);
    box(W + 0.4, 0.08, 0.24, at, y - H / 2 - 0.04, wall + 0.1); // sill
    box(0.06, H, 0.04, at, y, wall - R + 0.04); box(W, 0.06, 0.04, at, y + 0.1, wall - R + 0.04); // glazing bars
    return g;
  }

  function build(id) {
    disposeGroup();
    room = ROOMS[id];
    group = new THREE.Group();
    const { w, d } = room;
    const std = (map) => new THREE.MeshStandardMaterial({ map, roughness: 1 });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), std(floorTexture(w, d, room)));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.userData.floor = true;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, WALL_H), std(wallTexture(w, room.window, room.style)));
    back.material.alphaTest = 0.5; // the window is a hole in it
    back.position.set(0, WALL_H / 2, -d / 2);
    const left = new THREE.Mesh(new THREE.PlaneGeometry(d, WALL_H), std(wallTexture(d, null, room.style)));
    left.position.set(-w / 2, WALL_H / 2, 0); left.rotation.y = Math.PI / 2;
    const right = new THREE.Mesh(new THREE.PlaneGeometry(d, WALL_H), std(wallTexture(d, null, room.style)));
    right.position.set(w / 2, WALL_H / 2, 0); right.rotation.y = -Math.PI / 2;
    [back, left, right].forEach((m) => { m.receiveShadow = true; });
    back.castShadow = true; // the sun comes in through the window only (the hole is cut by alphaTest)
    group.add(floor, back, left, right);
    // the views behind the window are wider than the wall: hide whatever of them shows above or beside the room
    const mask = new THREE.MeshBasicMaterial({ colorWrite: false });
    [[60, 40, 0, WALL_H + 20], [40, 60, -w / 2 - 20, 0], [40, 60, w / 2 + 20, 0]].forEach(([mw, mh, x, y]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), mask);
      m.position.set(x, y, -d / 2 - 0.01);
      group.add(m);
    });
    group.userData.floor = floor;

    items = [];
    const add = (item, mesh) => { mesh.userData.item = item; items.push({ item, mesh }); group.add(mesh); };

    room.decor.forEach((o) => {
      if (o.blocks) { group.add(blocksOf(o)); return; }
      const f = FURNITURE[o.sprite], m = card(makeSprite(f.w, f.h, (p, c) => f.draw(p, c, o.data)), !o.wall);
      if (LAMPS.has(o.sprite)) m.castShadow = false; // a lamp doesn't shade its own light
      if (o.wall) placeOnWall(m, room, o.wall, o.at, o.y ?? m.userData.H / 2 - 1 / U); // hung at y, or standing on the floor
      else m.position.set(o.x, o.y || 0, o.z); // y: hung from the ceiling
      group.add(m);
    });
    room.objects.forEach((o) => {
      if (o.blocks) {
        const g = blocksOf(o);
        g.children.forEach((c) => { c.userData.item = { ...o, kind: 'object' }; });
        g.userData.base = g.position.clone();
        add({ ...o, kind: 'object' }, g);
        return;
      }
      const f = FURNITURE[o.sprite];
      const sprite = makeSprite(f.w, f.h, (p, c) => f.draw(p, c, dataFor(o)));
      let m = o.ledge ? onShelf(sprite, o.depth, o.ledge) : card(sprite, !o.wall);
      if (o.wall) placeOnWall(o.depth && !o.ledge ? (m = thick(m, o.depth)) : m, room, o.wall, o.at, o.y);
      else m.position.set(o.x, o.y || 0, o.z);
      if (o.depth) m.traverse((c) => { c.userData.item = { ...o, kind: 'object' }; });
      m.userData.base = m.position.clone();
      if (o.id === 'nameplate') m.position.z += 0.02; // sits on the front door
      add({ ...o, kind: 'object' }, m);
    });
    room.doors.forEach((door) => {
      const item = { ...door, kind: 'door' };
      if (door.wall === 'front') {
        const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshStandardMaterial({ color: '#7a3b3b', roughness: 1 }));
        mat.rotation.x = -Math.PI / 2; mat.position.set(door.at, 0.01, d / 2 - 0.35);
        add(item, mat);
        return;
      }
      const m = card(makeSprite(FURNITURE.door.w, FURNITURE.door.h, (p) => FURNITURE.door.draw(p, null, { closed: !ROOMS[door.to].built, front: door.front })), false);
      placeOnWall(m, room, door.wall, door.at, m.userData.H / 2 - 1 / U);
      add(item, m);
    });

    // daylight: the window, its shaft and its print on the floor, the dust in it
    view = []; shaft = []; dust = null;
    if (room.window) {
      const { at, y } = room.window;
      // the view: each layer a plane behind the wall, painted in relight()
      VIEWS[room.window.view].layers.forEach((layer) => {
        const r = layerRect(room.window, layer.depth), z = -d / 2 - 0.18 - layer.depth;
        const plane = (dz) => {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.h), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false }));
          m.position.set(r.x, r.y, z + dz); m.renderOrder = -10 + layer.depth * -1; group.add(m);
          return m;
        };
        view.push({ layer, r, base: plane(0), lights: layer.lights ? plane(0.01) : null });
      });
      group.add(windowOf(room.window, d));
      const corners = [[at - 0.85, y + 0.75], [at + 0.85, y + 0.75], [at + 0.85, y - 0.75], [at - 0.85, y - 0.75]];
      const onWall = corners.map(([x, yy]) => new THREE.Vector3(x, yy, -d / 2 + 0.05));
      const onFloor = corners.map(([x, yy]) => new THREE.Vector3(x + LIGHT_DIR.x * yy, 0.02, -d / 2 + 0.05 + LIGHT_DIR.z * yy));
      const shaftMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        uniforms: { col: { value: new THREE.Color('#ffb070') }, k: { value: 1 } },
        vertexShader: 'varying float t; void main(){ t = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'uniform vec3 col; uniform float k; varying float t; void main(){ gl_FragColor = vec4(col * k * (0.015 + 0.075 * t * t), 1.0);\n#include <colorspace_fragment>\n}'
      });
      for (let i = 0; i < 4; i++) shaft.push(quad([onWall[i], onWall[(i + 1) % 4], onFloor[(i + 1) % 4], onFloor[i]], shaftMat));
      const printTex = painted(34 / U, 30 / U, (g) => { g.rect(0, 0, 34, 30, '#ffffff'); g.rect(16, 0, 2, 30, '#000000'); g.rect(0, 14, 34, 2, '#000000'); });
      const print = quad(onFloor, new THREE.MeshBasicMaterial({ map: printTex, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false }));
      shaft.push(print);
      shaft.forEach((m) => group.add(m));
      if (full && !reducedMotion) {
        const n = 90, r = seed(21);
        dustSeed = Array.from({ length: n }, () => [r(), r(), r(), r() * 6.28]);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
        dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffe0b0', size: 0.045, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
        dust.userData = { at, y, d };
        group.add(dust);
      }
    }
    lamp.position.set(...(room.lamp || [0, 2.5, -1]));
    lamp.color.set(room.lampColor || '#ffb35c'); // the garage's strip lights are cold
    // a halo only where a bulb is drawn: elsewhere the lamp is off-screen
    lampHalo = full && room.lampGlow ? halo(room.lampColor || '#ffcf80', 0.9, 0.3) : null;
    if (lampHalo) { lampHalo.position.set(...room.lampGlow); group.add(lampHalo); }
    scene.add(group);
    light = null; // relight now
  }

  function relight() {
    shadowsStale = true;
    light = lightIn(room, houseLightAt(now()));
    lightAt = performance.now();
    ambient.color.set(light.ambient.color); ambient.intensity = light.ambient.intensity;
    lamp.intensity = light.lamp;
    if (bloom) bloom.enabled = light.phase !== 'day'; // by day nothing is bright enough to bloom: half the frame saved
    sun.color.set(light.window.color); sun.intensity = room.window ? light.window.intensity : 0; // no window, no sun
    if (room.window) {
      const { at, y } = room.window;
      sun.position.set(at - LIGHT_DIR.x * 8, y - LIGHT_DIR.y * 8, -room.d / 2 - LIGHT_DIR.z * 8);
      sun.target.position.set(at, y, -room.d / 2); // along LIGHT_DIR, as the shaft is drawn
    }
    const date = now();
    view.forEach(({ layer, r, base, lights }) => {
      // fewer pixels per unit the further back, so they look the size of the room's
      const s = (U * 18) / (18 + layer.depth), W = Math.round(r.w * s), H = Math.round(r.h * s);
      const v = { W, H, s, cx: W / 2, cy: H / 2, light, date }; // the layer is centred on the window as usually seen
      const paint = (mesh, fn) => {
        const k = canvas2d(W, H); fn(pen(k.getContext('2d')), v);
        mesh.material.map?.dispose(); mesh.material.map = pixelTexture(k);
        if (layer.drift) mesh.material.map.wrapS = THREE.RepeatWrapping;
        mesh.material.needsUpdate = true;
      };
      paint(base, layer.paint);
      base.material.color.set(layer.tint ? tintFor(light) : '#ffffff');
      if (lights) { paint(lights, layer.lights); lights.visible = light.phase !== 'day'; }
    });
    const k = Math.min(1.5, light.window.intensity / 1.5);
    shaft.forEach((m) => { if (m.material.uniforms) { m.material.uniforms.col.value.set(light.window.color); m.material.uniforms.k.value = k; } else { m.material.color.set(light.window.color); m.material.opacity = 0.3 * k; } });
    if (dust) { const { color, opacity } = dustIn(light); dust.material.color.set(color); dust.material.opacity = opacity; }
    if (lampHalo) lampHalo.material.color.set(room.lampColor || '#ffcf80').multiplyScalar(0.3 * Math.min(1, light.lamp / 12));
  }

  function enterRoom(id, via) {
    shadowsStale = true;
    const prev = room?.id;
    build(id);
    const back = room.doors.find((x) => x.to === (via || prev));
    pos = back ? interactPoint(room, back) : { x: 0, z: room.d / 2 - 1.5 };
    target = null;
    if (reducedMotion) first = true;
    setNear(null);
    onRoom(id);
    onSpot({ room: id, ...pos, ...facing }); // a reload right after a door lands in the new room
  }

  function setNear(n) {
    if (near?.id === n?.id && near?.kind === n?.kind) return;
    items.forEach(({ item, mesh }) => mesh.traverse((c) => [].concat(c.material || []).forEach((m) => { if (m.emissiveIntensity !== undefined) m.emissiveIntensity = item.id === n?.id && item.kind === n?.kind ? 0.1 : 0; })));
    near = n ? (n.kind === 'door' ? { ...n, ...doorLabel(n) } : { ...n, sub: subOf(n) }) : null;
    onNear(near);
  }

  function use(item) {
    if (!item) return;
    if (item.kind === 'door') {
      if (ROOMS[item.to].built) { if (item.via) onVia(item.via); enterRoom(item.to, room.id); }
      else onLook({ name: 'Still being furnished', sub: ROOMS[item.to].name });
      return;
    }
    onLook(item); // the stage decides: open it, show its note, or follow the note's link
  }

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (paused && drawn) return; // a paused house still shows once, behind a deep-linked panel
    drawn = true;
    if (!light || t - lightAt > 60000) relight();

    let d = dir;
    if (!d.x && !d.z && target) {
      d = { x: target.x - pos.x, z: target.z - pos.z };
      if (Math.hypot(d.x, d.z) < 0.12) {
        d = { x: 0, z: 0 }; target = null;
        if (targetItem) { const it = targetItem; targetItem = null; use(it); }
      }
    }
    const moving = Boolean(d.x || d.z);
    if (moving) {
      const next = move(room, pos, d, dt);
      if (next.x === pos.x && next.z === pos.z && target) { target = null; targetItem = null; }
      pos = next;
      walkT += dt;
      facing = facingFor(d.x, d.z, facing);
      if (t - lastSpot > 500) { lastSpot = t; onSpot({ room: room.id, ...pos, ...facing }); }
    } else walkT = 0;

    const step = moving && !reducedMotion ? [0, 1, 0, 2][Math.floor(walkT / 0.14) % 4] : 0;
    const tex = frames[facing.view][step];
    me.material.map = tex;
    me.scale.x = facing.view === 'side' && facing.flip ? -1 : 1;
    me.position.set(pos.x, 0, pos.z);
    blob.position.set(pos.x, 0.015, pos.z);

    const cam = cameraFor(camera.aspect, pos, room);
    if (camera.fov !== cam.fov) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
    const camDist = Math.hypot(...cam.position.map((v, i) => v - cam.target[i]));
    scene.fog.near = camDist + 3; scene.fog.far = camDist + 20;
    const k = first || reducedMotion ? 1 : 0.06;
    first = false;
    camera.position.lerp(goal.set(...cam.position), k);
    look.lerp(aim.set(...cam.target), k === 1 ? 1 : 0.08);
    camera.lookAt(look);
    me.rotation.y = Math.atan2(camera.position.x - pos.x, camera.position.z - pos.z);

    setNear(nearest(room, pos));

    // the phone shakes on its table while it rings
    const phone = items.find((i) => i.item.id === 'phone');
    if (phone) {
      const k = t < ringUntil && !reducedMotion ? Math.sin(t / 22) * 0.02 : 0, b = phone.mesh.userData.base;
      phone.mesh.position.set(b.x + k, b.y + Math.abs(k), b.z);
    }

    if (!reducedMotion) view.forEach(({ layer, r, base }) => {
      if (layer.drift) base.material.map && (base.material.map.offset.x = (t / 1000 * 0.003) % 1); // clouds drift
      if (layer.sway) base.position.x = r.x + Math.sin(t / 1700) * 0.012; // leaves, washing
    });
    if (dust) {
      const a = dust.geometry.attributes.position, { at, y, d: depth } = dust.userData, time = t / 1000;
      dustSeed.forEach(([s, u, tt, ph], i) => {
        const x = at - 0.85 + s * 1.7, yy = y - 0.75 + u * 1.5, f = 0.08 + ((tt + time * 0.012) % 1) * 0.8;
        a.setXYZ(i, x + LIGHT_DIR.x * yy * f + Math.sin(time * 0.6 + ph) * 0.05, yy * (1 - f) + Math.sin(time * 0.4 + ph * 2) * 0.06, -depth / 2 + 0.05 + LIGHT_DIR.z * yy * f);
      });
      a.needsUpdate = true;
    }
    if (!reducedMotion && light) lamp.intensity = light.lamp * (1 + Math.sin(t / 900) * 0.03);
    // the camera doesn't change a shadow; the character, its turn and step, and the ringing phone do
    const shaking = t < ringUntil;
    renderer.shadowMap.needsUpdate = shadowsStale || moving || shaking || tex !== lastTex || Math.abs(me.rotation.y - lastTurn) > 1e-4;
    shadowsStale = shaking; // once more when it stops, to put the phone's shadow back
    lastTex = tex; lastTurn = me.rotation.y;
    // nothing moving: 30 frames a second are enough for the dust and the lamp. Not in the first 60,
    // which the quality watch times (skipped frames would hide a slow GPU)
    const still = !moving && !shaking && !renderer.shadowMap.needsUpdate && camera.position.distanceToSquared(goal) < 1e-6;
    if (still && ++framesSeen > 60 && t - lastDraw < 30) return;
    lastDraw = t;
    composer ? composer.render() : renderer.render(scene, camera);
  }

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); onLost(); });

  enterRoom(opts.start?.room && ROOMS[opts.start.room]?.built ? opts.start.room : 'entrance');
  if (opts.start && ROOMS[opts.start.room]?.built) {
    pos = { x: opts.start.x, z: opts.start.z };
    facing = { view: opts.start.view || 'front', flip: Boolean(opts.start.flip) };
  } else pos = { x: 0, z: 2 };
  onSpot({ room: room.id, ...pos, ...facing });
  raf = requestAnimationFrame(frame);

  return {
    setDir(next) { dir = next; if (next.x || next.z) { target = null; targetItem = null; } },
    walkTo(x, y) {
      ndc.set(x, y);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(items.map((i) => i.mesh))[0];
      if (hit) { targetItem = hit.object.userData.item; target = interactPoint(room, targetItem); return; }
      const f = ray.intersectObject(group.userData.floor)[0];
      if (f) { target = { x: f.point.x, z: f.point.z }; targetItem = null; }
    },
    interact() { use(near); },
    ring() { ringUntil = performance.now() + 1100; },
    enterRoom,
    pause(on) { paused = on; if (!on) last = performance.now(); },
    resize(w, h) {
      renderer.setSize(w, h, false);
      composer?.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      first = true;
      drawn = false; // setSize cleared the canvas: a paused house must draw again
    },
    project(item) {
      const hit = items.find((i) => i.item.id === item?.id && i.item.kind === item?.kind);
      if (!hit) return null;
      const box = new THREE.Box3().setFromObject(hit.mesh);
      const v = new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y + 0.2, (box.min.z + box.max.z) / 2).project(camera);
      const r = canvas.getBoundingClientRect();
      return { x: (v.x * 0.5 + 0.5) * r.width, y: (-v.y * 0.5 + 0.5) * r.height };
    },
    dispose() {
      cancelAnimationFrame(raf);
      disposeGroup();
      Object.values(frames).flat().forEach((t) => t.dispose());
      composer?.passes.forEach((p) => p.dispose?.());
      composer?.dispose?.();
      sun.shadow.dispose(); lamp.shadow.dispose();
      [me, blob].forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
      renderer.dispose();
    }
  };
}

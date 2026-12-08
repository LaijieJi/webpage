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
import { ROOMS, spriteData, subOf as subFor } from './rooms.js';
import { move, nearest, interactPoint, facingFor } from './walk.js';
import { houseLightAt } from './light.js';
import { cameraFor } from './camera.js';

const WALL_H = 5;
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
function floorTexture(w, d) {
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

function wallTexture(w, win) {
  return painted(w, WALL_H, (g) => {
    const H = WALL_H * U, top = 86;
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
      g.box(cx - 23, cy - 21, 47, 42, '#7a5234'); g.rect(cx - 21, cy - 19, 43, 38, '#1a1426'); g.box(cx - 25, cy + 18, 51, 3, '#8a6440');
    }
  });
}

function skyTexture([top, bottom]) {
  return painted(1.7, 1.5, (g) => {
    const W = Math.round(1.7 * U), H = Math.round(1.5 * U), steps = 6;
    const mixHex = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
    for (let i = 0; i < steps; i++) {
      const y = Math.floor((i * H) / steps);
      g.rect(0, y, W, H, mixHex(top, bottom, i / (steps - 1)));
      if (i) g.dither(0, y - 1, W, 2, mixHex(top, bottom, (i - 1) / (steps - 1)));
    }
    [[0, 30, 8, 6], [7, 27, 6, 9], [13, 31, 9, 5], [20, 29, 5, 7], [33, 28, 8, 8]].forEach(([x, y, w, h]) => g.rect(x, y, w, h, '#2a1f3c'));
    g.rect(19, 0, 2, H, '#5a3c26'); g.rect(0, 16, W, 2, '#5a3c26');
  });
}

function halo(color, size, strength) {
  const k = canvas2d(64, 64), c = k.getContext('2d'), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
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
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  m.userData.H = H;
  return m;
}

function placeOnWall(m, room, wall, at, y) {
  if (wall === 'back') { m.position.set(at, y, -room.d / 2 + 0.03); }
  else if (wall === 'left') { m.rotation.y = Math.PI / 2; m.position.set(-room.w / 2 + 0.03, y, at); }
  else if (wall === 'right') { m.rotation.y = -Math.PI / 2; m.position.set(room.w / 2 - 0.03, y, at); }
}

export function createHouse(canvas, opts) {
  const { tier, reducedMotion, data = {}, onNear = () => {}, onOpen = () => {}, onLook = () => {}, onRoom = () => {}, onSpot = () => {}, onLost = () => {}, now = () => new Date() } = opts;
  const full = tier === 'full';

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(full ? Math.min(devicePixelRatio, 2) : 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#120f1c');
  scene.fog = new THREE.Fog('#120f1c', 20, 40);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

  const ambient = new THREE.AmbientLight('#615a86', 0.8);
  const hemi = new THREE.HemisphereLight('#8f9fd8', '#3a2414', 0.6);
  const lamp = new THREE.PointLight('#ffb35c', 32, 9, 2);
  lamp.castShadow = full;
  const sun = new THREE.DirectionalLight('#ff9a5a', 1.5);
  sun.castShadow = true;
  const shadow = full ? 1024 : 512;
  sun.shadow.mapSize.set(shadow, shadow);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
  const fill = new THREE.DirectionalLight('#9fb0ff', 0.75);
  fill.position.set(0, 4, 12);
  scene.add(ambient, hemi, lamp, sun, sun.target, fill);

  let composer = null;
  if (full) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), 0.6, 0.5, 0.82));
    composer.addPass(new OutputPass());
  }

  // the visitor
  const frames = Object.fromEntries(['front', 'back', 'side'].map((v) => [v, [0, 1, 2].map((s) => pixelTexture(makeSprite(CHAR.w, CHAR.h, (p) => drawCharacter(p, v, s))))]));
  const me = card(makeSprite(CHAR.w, CHAR.h, (p) => drawCharacter(p, 'front', 0)), true);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.35, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2;
  blob.scale.set(1, 0.55, 1);
  scene.add(me, blob);

  let room = null, group = null, items = [], skyMesh = null, shaft = [], dust = null, dustSeed = [], lampHalo = null;
  let pos = { x: 0, z: 0 }, facing = { view: 'front', flip: false }, dir = { x: 0, z: 0 }, target = null, targetItem = null;
  let near = null, paused = false, drawn = false, ringUntil = 0, walkT = 0, lastSpot = 0, light = null, lightAt = 0, first = true, raf = 0, last = performance.now();
  const look = new THREE.Vector3();

  const disposeGroup = () => {
    if (!group) return;
    group.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose(); }); });
    scene.remove(group);
  };

  const dataFor = (o) => spriteData(o, data);
  const subOf = (o) => subFor(o, data);

  function build(id) {
    disposeGroup();
    room = ROOMS[id];
    group = new THREE.Group();
    const { w, d } = room;
    const std = (map) => new THREE.MeshStandardMaterial({ map, roughness: 1 });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), std(floorTexture(w, d)));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.userData.floor = true;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, WALL_H), std(wallTexture(w, room.window)));
    back.position.set(0, WALL_H / 2, -d / 2);
    const left = new THREE.Mesh(new THREE.PlaneGeometry(d, WALL_H), std(wallTexture(d)));
    left.position.set(-w / 2, WALL_H / 2, 0); left.rotation.y = Math.PI / 2;
    const right = new THREE.Mesh(new THREE.PlaneGeometry(d, WALL_H), std(wallTexture(d)));
    right.position.set(w / 2, WALL_H / 2, 0); right.rotation.y = -Math.PI / 2;
    [back, left, right].forEach((m) => { m.receiveShadow = true; });
    group.add(floor, back, left, right);
    group.userData.floor = floor;

    items = [];
    const add = (item, mesh) => { mesh.userData.item = item; items.push({ item, mesh }); group.add(mesh); };

    room.decor.forEach((o) => {
      const f = FURNITURE[o.sprite], m = card(makeSprite(f.w, f.h, (p, c) => f.draw(p, c, o.data)), false);
      placeOnWall(m, room, o.wall, o.at, m.userData.H / 2 - 1 / U);
      group.add(m);
    });
    room.objects.forEach((o) => {
      const f = FURNITURE[o.sprite], m = card(makeSprite(f.w, f.h, (p, c) => f.draw(p, c, dataFor(o))), !o.wall);
      if (o.wall) placeOnWall(m, room, o.wall, o.at, o.y);
      else m.position.set(o.x, o.y || 0, o.z);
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
      const m = card(makeSprite(FURNITURE.door.w, FURNITURE.door.h, (p) => FURNITURE.door.draw(p, null, { closed: !ROOMS[door.to].built })), false);
      placeOnWall(m, room, door.wall, door.at, m.userData.H / 2 - 1 / U);
      add(item, m);
    });

    // daylight: the window, its shaft and its print on the floor, the dust in it
    skyMesh = null; shaft = []; dust = null;
    if (room.window) {
      const { at, y } = room.window;
      skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.3, 1.2) }));
      skyMesh.position.set(at, y, -d / 2 + 0.01);
      group.add(skyMesh);
      const corners = [[at - 0.85, y + 0.75], [at + 0.85, y + 0.75], [at + 0.85, y - 0.75], [at - 0.85, y - 0.75]];
      const onWall = corners.map(([x, yy]) => new THREE.Vector3(x, yy, -d / 2 + 0.05));
      const onFloor = corners.map(([x, yy]) => new THREE.Vector3(x + LIGHT_DIR.x * yy, 0.02, -d / 2 + 0.05 + LIGHT_DIR.z * yy));
      const shaftMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        uniforms: { col: { value: new THREE.Color('#ffb070') }, k: { value: 1 } },
        vertexShader: 'varying float t; void main(){ t = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'uniform vec3 col; uniform float k; varying float t; void main(){ gl_FragColor = vec4(col * k * (0.015 + 0.075 * t * t), 1.0); }'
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
    lampHalo = full ? halo('#ffcf80', 0.5, 0.45) : null;
    if (lampHalo) { lampHalo.position.set(...(room.lampGlow || room.lamp || [0, 2.5, -1])); group.add(lampHalo); }
    scene.add(group);
    light = null; // relight now
  }

  function relight() {
    light = houseLightAt(now());
    lightAt = performance.now();
    ambient.color.set(light.ambient.color); ambient.intensity = light.ambient.intensity;
    lamp.intensity = light.lamp;
    sun.color.set(light.window.color); sun.intensity = light.window.intensity;
    if (room.window) {
      sun.position.set(room.window.at - LIGHT_DIR.x * 8, room.window.y - LIGHT_DIR.y * 8, -room.d / 2 - LIGHT_DIR.z * 8);
      sun.target.position.set(room.window.at, 0, 0);
    } else sun.position.set(6, 7, 4);
    if (skyMesh) { skyMesh.material.map?.dispose(); skyMesh.material.map = skyTexture(light.sky); skyMesh.material.needsUpdate = true; }
    const k = Math.min(1.5, light.window.intensity / 1.5);
    shaft.forEach((m) => { if (m.material.uniforms) { m.material.uniforms.col.value.set(light.window.color); m.material.uniforms.k.value = k; } else { m.material.color.set(light.window.color); m.material.opacity = 0.3 * k; } });
    if (lampHalo) lampHalo.material.color.set('#ffcf80').multiplyScalar(0.45 * Math.min(1, light.lamp / 32));
  }

  function enterRoom(id, via) {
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
    items.forEach(({ item, mesh }) => { if (mesh.material.emissiveIntensity !== undefined) mesh.material.emissiveIntensity = item.id === n?.id && item.kind === n?.kind ? 0.1 : 0; });
    near = n ? { ...n, sub: n.kind === 'door' ? (ROOMS[n.to].built ? ROOMS[n.to].name : 'Still being furnished') : subOf(n), name: n.kind === 'door' ? (ROOMS[n.to].built ? `To the ${ROOMS[n.to].name.toLowerCase()}` : ROOMS[n.to].name) : n.name } : null;
    onNear(near);
  }

  function use(item) {
    if (!item) return;
    if (item.kind === 'door') {
      if (ROOMS[item.to].built) enterRoom(item.to, room.id);
      else onLook({ name: 'Still being furnished', sub: ROOMS[item.to].name });
      return;
    }
    if (item.opens) onOpen(item.opens);
    else onLook({ name: item.name, sub: item.note || subOf(item) });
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
    me.material.map = tex; me.customDepthMaterial.map = tex;
    me.scale.x = facing.view === 'side' && facing.flip ? -1 : 1;
    me.position.set(pos.x, 0, pos.z);
    blob.position.set(pos.x, 0.015, pos.z);

    const cam = cameraFor(camera.aspect, pos, room);
    if (camera.fov !== cam.fov) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
    const camDist = Math.hypot(...cam.position.map((v, i) => v - cam.target[i]));
    scene.fog.near = camDist + 3; scene.fog.far = camDist + 20;
    const k = first || reducedMotion ? 1 : 0.06;
    first = false;
    camera.position.lerp(new THREE.Vector3(...cam.position), k);
    look.lerp(new THREE.Vector3(...cam.target), k === 1 ? 1 : 0.08);
    camera.lookAt(look);
    me.rotation.y = Math.atan2(camera.position.x - pos.x, camera.position.z - pos.z);

    setNear(nearest(room, pos));

    // the phone shakes on its table while it rings
    const phone = items.find((i) => i.item.id === 'phone');
    if (phone) {
      const k = t < ringUntil && !reducedMotion ? Math.sin(t / 22) * 0.02 : 0, b = phone.mesh.userData.base;
      phone.mesh.position.set(b.x + k, b.y + Math.abs(k), b.z);
    }

    if (dust) {
      const a = dust.geometry.attributes.position, { at, y, d: depth } = dust.userData, time = t / 1000;
      dustSeed.forEach(([s, u, tt, ph], i) => {
        const x = at - 0.85 + s * 1.7, yy = y - 0.75 + u * 1.5, f = 0.08 + ((tt + time * 0.012) % 1) * 0.8;
        a.setXYZ(i, x + LIGHT_DIR.x * yy * f + Math.sin(time * 0.6 + ph) * 0.05, yy * (1 - f) + Math.sin(time * 0.4 + ph * 2) * 0.06, -depth / 2 + 0.05 + LIGHT_DIR.z * yy * f);
      });
      a.needsUpdate = true;
    }
    if (!reducedMotion && light) lamp.intensity = light.lamp + Math.sin(t / 900) * 1.5;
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
      composer?.dispose?.();
      renderer.dispose();
    }
  };
}

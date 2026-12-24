import { reactive } from 'vue';

// Putting the phone down, step by step (ms). The screen goes off, the phone
// drops out of the picture while your eyes refocus on the desk,
// a breath on the desk, then you lean into the laptop and the page comes up
// once the lean has mostly happened (any sooner and it hides it).
const FIRST = [
  { name: 'screen-off', at: 0, ms: 180 },
  { name: 'lower', at: 150, ms: 480 },
  { name: 'focus', at: 200, ms: 520 },
  { name: 'hold', at: 720, ms: 250 },
  { name: 'lean', at: 970, ms: 420 },
  { name: 'page-in', at: 1230, ms: 270 }
];
const REPEAT = 0.75; // the same gesture, quicker, once you know it (not so quick the lean is lost)

export function putDown({ repeat, reduced }) {
  if (reduced) return [{ name: 'page-in', at: 0, ms: 200 }];
  if (!repeat) return FIRST.map((s) => ({ ...s }));
  const hold = FIRST.find((s) => s.name === 'hold');
  return FIRST.filter((s) => s !== hold).map((s) => {
    const at = s.at >= hold.at + hold.ms ? s.at - hold.ms : s.at;
    return { name: s.name, at: Math.round(at * REPEAT), ms: Math.round(s.ms * REPEAT) };
  });
}

// Picking it up again: the reverse, and quicker.
export function pickUp({ reduced }) {
  if (reduced) return [{ name: 'page-out', at: 0, ms: 200 }];
  return [
    { name: 'page-out', at: 0, ms: 160 },
    { name: 'lean-back', at: 0, ms: 440 },
    { name: 'raise', at: 80, ms: 420 },
    { name: 'screen-on', at: 300, ms: 200 } // it wakes as it comes up to you, as an iPhone does
  ];
}

export const total = (steps) => Math.max(...steps.map((s) => s.at + s.ms));

// One transition at a time; `puts` counts put-downs this session (repeats are quicker);
// `plain`: reading it as a normal website, whose Home is /home and not the phone.
export const stage = reactive({ mode: 'idle', puts: 0, plain: false, expect: null, target: null, id: 0 });
// begin() hands out a token (0 when one is already running); a transition
// checks alive(token) after each wait and stops if it has been overtaken.
export function begin(mode) {
  if (stage.mode !== 'idle') return 0;
  stage.mode = mode;
  return ++stage.id;
}
export const alive = (token) => token === stage.id && stage.mode !== 'idle';
export function end(token) {
  if (token !== undefined && token !== stage.id) return; // a late finish of an overtaken one
  stage.mode = 'idle';
  stage.expect = null;
  stage.target = null;
}
// The transition navigates itself half way (stage.expect); any other
// navigation (Back pressed mid-way) must not leave it stuck.
export function onRoute(path) {
  if (stage.mode !== 'idle' && path !== stage.expect) { stage.id++; end(); }
}

// Plays the timelines (timeline.js) on the scene's parts (PhoneScene's parts()).
// Only transform, opacity and filter move. Browser only.

const IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)';
const OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
const HELD = 'translateX(-50%)'; // PhoneScene's .scene__held at rest
const LOWERED = `${HELD} translateY(110vh) rotate(9deg)`;
// as an iPhone locks: the picture goes to black in place
const SCREEN_ON = { filter: 'brightness(1)' };
const SCREEN_OFF = { filter: 'brightness(0)' };

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const named = (steps) => Object.fromEntries(steps.map((s) => [s.name, s]));
const play = (el, frames, step, easing = IN_OUT) => el.animate(frames, { duration: step.ms, delay: step.at, easing, fill: 'both' });
const finish = (anims) => anims.forEach((a) => a.cancel()); // back to what the stylesheet says

// The page's main pictures (the ones it fetches first) ready to paint, so none
// pops in after the page has faded in; never waits longer than `cap`.
export function pictured(el, cap = 800) {
  const imgs = [...(el?.querySelectorAll('img[fetchpriority="high"]') || [])];
  return Promise.race([Promise.all(imgs.map((i) => i.decode().catch(() => {}))), wait(cap)]).then(() => {});
}

// how far to lean in so the laptop's screen fills the window, and from where
function lean(laptop) {
  const r = laptop.getBoundingClientRect();
  return { origin: `${r.left + r.width / 2}px ${r.top + r.height / 2}px`, scale: Math.max(innerWidth / r.width, innerHeight / r.height) * 1.08 };
}

// Put the phone down, then `navigate()` (resolves to the page element) and bring the page in.
// `photo` (flight.js), if one has left the phone, lands on the page's own ([data-hero]).
export async function playPutDown(parts, steps, { mobile, reduced, navigate, photo, alive = () => true }) {
  const s = named(steps), anims = [];
  if (s['screen-off']) {
    anims.push(play(parts.screen, [SCREEN_ON, SCREEN_OFF], s['screen-off'], OUT));
  }
  if (!mobile) {
    if (s.lower) anims.push(play(parts.held, [{ transform: HELD, filter: 'blur(0px)' }, { transform: LOWERED, filter: 'blur(5px)' }], s.lower, 'cubic-bezier(0.55, 0, 0.45, 1)'));
    if (s.focus) parts.layers.forEach((l) => anims.push(play(l, [{ filter: getComputedStyle(l).filter }, { filter: 'blur(0px)' }], s.focus)));
    if (s.lean) {
      const { origin, scale } = lean(parts.laptop);
      parts.art.style.transformOrigin = origin;
      anims.push(play(parts.art, [{ transform: 'scale(1)' }, { transform: `scale(${scale})` }], s.lean));
    }
  }
  const page = s['page-in'];
  // on a phone there is no desk to look at: the page follows the screen going off
  const at = mobile && s['screen-off'] ? s['screen-off'].at + s['screen-off'].ms : page.at;
  await wait(at);
  if (!alive()) { photo?.drop(); return finish(anims); } // Back was pressed: stay where the visitor went
  // a page that fails to load gives the phone back, not an empty desk
  const el = await navigate().catch((e) => { photo?.drop(); finish(anims); throw e; });
  if (el) el.style.opacity = '0'; // unseen until its photo is ready, held on the laptop meanwhile
  await pictured(el);
  const landing = el?.querySelector('[data-hero]');
  const frames = reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'scale(0.985)' }, { opacity: 1, transform: 'none' }];
  const pageIn = el?.animate(frames, { duration: page.ms, easing: OUT, fill: 'both' });
  if (el) el.style.opacity = '';
  await Promise.all([wait(page.ms), photo?.land(landing)]);
  pageIn?.cancel();
  finish(anims);
}

// Pick the phone up from `page`, then `navigate()` back to it.
export async function playPickUp(parts, steps, { mobile, page, navigate, alive = () => true }) {
  const s = named(steps), anims = [];
  if (s['page-out'] && page) anims.push(play(page, [{ opacity: 1 }, { opacity: 0 }], s['page-out'], OUT));
  if (!mobile && s['lean-back']) {
    const { origin, scale } = lean(parts.laptop);
    parts.art.style.transformOrigin = origin;
    anims.push(play(parts.art, [{ transform: `scale(${scale})` }, { transform: 'scale(1)' }], s['lean-back']));
    parts.layers.forEach((l) => anims.push(play(l, [{ filter: 'blur(0px)' }, { filter: getComputedStyle(l).filter }], s['lean-back'])));
  }
  if (!mobile && s.raise) anims.push(play(parts.held, [{ transform: LOWERED, filter: 'blur(5px)' }, { transform: HELD, filter: 'blur(0px)' }], s.raise, OUT));
  if (s['screen-on']) anims.push(play(parts.screen, [SCREEN_OFF, SCREEN_ON], s['screen-on'], OUT));
  await wait(Math.max(...steps.map((x) => x.at + x.ms)));
  if (!alive()) return finish(anims);
  await navigate().finally(() => finish(anims));
}

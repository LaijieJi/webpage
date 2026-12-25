// A photo leaving the phone for the page it opens: the same picture, from the
// card it was in to its place on the page. Only transform, clip-path and opacity move.

// the whole picture, of which the box `r` shows the middle (object-fit: cover)
export function coverBox(r, ratio) {
  const width = Math.max(r.width, r.height * ratio), height = width / ratio;
  return { left: r.left + (r.width - width) / 2, top: r.top + (r.height - height) / 2, width, height };
}

// the part of the picture `box` seen through `r`, in the measures of one `k` times smaller
export function seen(box, r, round = 0, k = 1) {
  const px = (n) => `${(Math.max(0, n) / k).toFixed(2)}px`;
  return `inset(${px(r.top - box.top)} ${px(box.left + box.width - r.left - r.width)} ${px(box.top + box.height - r.top - r.height)} ${px(r.left - box.left)} round ${px(round)})`;
}

const rect = (el) => { const { left, top, width, height } = el.getBoundingClientRect(); return { left, top, width, height }; };
const size = (b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, `${v}px`]));

// Lifts `img` off the phone. land(hero) flies it there; drop() takes it away.
export function takeOff(img, round) {
  const ratio = img.naturalWidth / img.naturalHeight;
  const from = rect(img), box = coverBox(from, ratio);
  const el = new Image();
  el.src = img.currentSrc || img.src;
  el.alt = '';
  el.decoding = 'sync';
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, { position: 'fixed', zIndex: 10, maxWidth: 'none', pointerEvents: 'none', transformOrigin: '0 0', clipPath: seen(box, from, round), ...size(box) });
  document.body.append(el);
  // the card's words and shade go with the screen; the photo comes up in their place
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
  const drop = () => el.remove();

  async function land(hero) {
    const to = hero && rect(hero);
    if (!to?.width || to.top >= innerHeight || to.top + to.height <= 0) {
      await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).finished.catch(() => {});
      return drop();
    }
    const end = coverBox(to, ratio), k = box.width / end.width;
    Object.assign(el.style, { ...size(end), clipPath: seen(end, to, 2) });
    hero.style.visibility = 'hidden'; // one photo, not two
    try {
      await el.animate(
        [{ transform: `translate(${box.left - end.left}px, ${box.top - end.top}px) scale(${k})`, clipPath: seen(box, from, round, k) }, { transform: 'none', clipPath: seen(end, to, 2) }],
        { duration: 520, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }
      ).finished;
    } catch { /* cut short: the page has its own */ } finally {
      hero.style.visibility = '';
      drop();
    }
  }
  return { land, drop };
}

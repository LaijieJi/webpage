// Has the visitor done anything yet? Opening or closing an app moves the focus
// with it, for keyboards and screen readers (whose click may come with no key or
// pointer event). Not on a page that has just loaded: there the browser would
// draw a focus ring out of nowhere. After a click or a tap it draws none.
let acted = false;
if (typeof document !== 'undefined') {
  for (const type of ['keydown', 'pointerdown', 'click']) document.addEventListener(type, () => { acted = true; }, true);
}
export const hasActed = () => acted;

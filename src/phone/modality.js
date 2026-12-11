// Was the last thing the visitor did a key press (rather than a click or a tap)?
// Focus is moved for keyboard and screen reader users; a reload or a click
// leaves it where it is, so no focus ring appears out of nowhere.
let keyboard = false;
if (typeof document !== 'undefined') {
  document.addEventListener('keydown', () => { keyboard = true; }, true);
  document.addEventListener('pointerdown', () => { keyboard = false; }, true);
}
export const usingKeyboard = () => keyboard;

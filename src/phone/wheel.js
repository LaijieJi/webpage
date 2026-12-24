// A mouse wheel's notch, as opposed to a trackpad (or a wheel that glides like
// one), whose scrolling follows the fingers and is the browser's to do. Browsers
// report a notch as 120 in wheelDelta, whatever its distance, and a trackpad's
// as three times its distance, rounded. In doubt, it is not a notch.
export const isNotch = ({ deltaY, deltaMode, wheelDeltaY }) =>
  deltaMode !== 0 || Boolean(wheelDeltaY && wheelDeltaY % 120 === 0 && Math.abs(wheelDeltaY + 3 * deltaY) > 3);

// Notches into screens: 1 or -1 to move, 0 while the last move is still under way.
export function notches() {
  let way = 0, movedAt = -Infinity;
  return ({ deltaY, timeStamp }) => {
    const dir = Math.sign(deltaY);
    if (!dir || (dir === way && timeStamp - movedAt < 450)) return 0;
    movedAt = timeStamp;
    return (way = dir);
  };
}

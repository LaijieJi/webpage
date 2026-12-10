// How much of the house a device gets: everything, a lighter version, or the
// flat drawing.
export function pickTier({ webgl, coarsePointer, cores, saveData }) {
  if (!webgl || saveData) return 'static';
  if (coarsePointer) return cores < 4 ? 'static' : 'lite';
  return 'full';
}

// Feed it frame times; it calls onSlow once if the first frames are too slow.
export function watchFrames(onSlow, { budgetMs = 34, frames = 30 } = {}) {
  const seen = [];
  let done = false;
  return (ms) => {
    if (done) return;
    seen.push(ms);
    if (seen.length < frames) return;
    done = true;
    const median = [...seen].sort((a, b) => a - b)[frames >> 1];
    if (median > budgetMs) onSlow();
  };
}

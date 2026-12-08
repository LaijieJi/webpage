// How tall a book stands on the shelf: the better I rated it, the taller.
// Unrated books stand at the base height.
export function spineHeight(rating) {
  if (!rating) return 70;
  return Math.max(60, Math.min(190, Math.round(70 + (rating - 3.6) * 92)));
}

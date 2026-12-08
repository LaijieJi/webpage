// The moment the house is lit for: now, or a preview - ?at=<ISO> for any
// moment, ?t=HH:MM for another time today in Valencia.
export function momentFrom(search, now = new Date()) {
  const q = new URLSearchParams(search);
  const at = q.get('at');
  if (at && /^\d{4}-\d{2}-\d{2}T/.test(at) && !Number.isNaN(Date.parse(at))) return new Date(at);
  const m = (q.get('t') || '').match(/^(\d{1,2}):(\d{2})$/);
  if (m && +m[1] < 24 && +m[2] < 60) {
    const valencia = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Madrid' }));
    const here = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
    const offset = valencia - here; // Valencia's offset from UTC right now
    const day = new Date(Date.UTC(valencia.getFullYear(), valencia.getMonth(), valencia.getDate(), +m[1], +m[2]));
    return new Date(day.getTime() - offset);
  }
  return now;
}

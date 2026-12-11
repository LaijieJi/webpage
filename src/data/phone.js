// The phone in the entrance keeps Valencia's hours: it rings while I'm up,
// and late at night the card says I'll answer in the morning.
const hourIn = (date) => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: 'numeric', hourCycle: 'h23' }).format(date));

export const phoneAwake = (date) => { const h = hourIn(date); return h >= 8 && h < 23; };

export const phoneLine = (date) => (phoneAwake(date)
  ? { title: 'Leave a message', lede: 'Email is the quickest way to reach me.' }
  : { title: "It's late here", lede: "Leave a message anyway. I'll read it in the morning." });

// The desk's light keeps Valencia's hours too: the morning through the window,
// the warm afternoon, dusk, and night with only the laptop's screen on.
export const lightAt = (date) => {
  const h = hourIn(date);
  if (h >= 22 || h < 7) return 'night';
  return h < 13 ? 'morning' : h < 19 ? 'afternoon' : 'evening';
};

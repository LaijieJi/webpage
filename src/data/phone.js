// The phone in the entrance keeps Valencia's hours: it rings while I'm up,
// and late at night the card says I'll answer in the morning.
const hourIn = (date) => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: 'numeric', hourCycle: 'h23' }).format(date));

// the time on his phone, the way an iPhone shows it (9:41)
export const phoneTime = (date) => date.toLocaleTimeString('es-ES', { hour: 'numeric', minute: '2-digit', timeZone: 'Europe/Madrid' });

export const phoneAwake = (date) => { const h = hourIn(date); return h >= 8 && h < 23; };

export const phoneLine = (date) => (phoneAwake(date)
  ? { title: 'Write to me', lede: 'Email is the quickest way to reach me.' }
  : { title: "It's late here", lede: "Write anyway. I'll read it in the morning." });

// The desk's light keeps Valencia's hours too: the morning through the window,
// the warm afternoon, dusk, and night with only the laptop's screen on.
export const lightAt = (date) => {
  const h = hourIn(date);
  if (h >= 22 || h < 7) return 'night';
  return h < 13 ? 'morning' : h < 19 ? 'afternoon' : 'evening';
};

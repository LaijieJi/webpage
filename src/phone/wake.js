// The phone wakes up once a visit (index.html marks the page before it is
// painted; HomeScreen.vue animates it). Done, or cut short by a tap: the home screen.
export const wakeUp = () => document.documentElement.classList.remove('waking');

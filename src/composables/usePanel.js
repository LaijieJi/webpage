import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// Closing a panel goes back to the house: back through history when the
// house is where you came from (so the spot is kept), otherwise straight home.
export function closeTarget(state) {
  return state?.back === '/' ? 'back' : 'home';
}

export function usePanel() {
  const route = useRoute();
  const router = useRouter();
  const panelOpen = computed(() => route.path !== '/');
  const closePanel = () => (closeTarget(window.history.state) === 'back' ? router.back() : router.push('/'));
  return { panelOpen, closePanel };
}

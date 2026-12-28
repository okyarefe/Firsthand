import { useSyncExternalStore } from 'react';

const phoneScreen = window.matchMedia('(max-width: 767px)');

function subscribe(onChange: () => void) {
  phoneScreen.addEventListener('change', onChange);
  return () => phoneScreen.removeEventListener('change', onChange);
}

export function useIsMobile() {
  return useSyncExternalStore(subscribe, () => phoneScreen.matches);
}

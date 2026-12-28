import { useSyncExternalStore } from 'react';
import { getData, subscribe } from '../api/requests.api';

export function useData() {
  return useSyncExternalStore(subscribe, getData);
}

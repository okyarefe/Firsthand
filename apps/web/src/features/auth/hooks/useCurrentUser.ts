import { useEffect, useState } from 'react';
import { type CurrentUser, fetchCurrentUser } from '../api/auth.api';

export function useCurrentUser() {
  console.log('Fetch current user ran');

  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>(
    'loading',
  );
  const [user, setUser] = useState<CurrentUser | null>(null);
  useEffect(() => {
    async function load() {
      try {
        setUser(await fetchCurrentUser());
        setStatus('ready');
      } catch {
        setStatus('failed');
      }
    }
    void load();
  }, []);

  function clearUser() {
    setUser(null);
  }

  return { status, user, clearUser };
}

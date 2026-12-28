const API_URL = import.meta.env.VITE_API_URL;

export type CurrentUser = {
  id: string;
  email: string;
  name: string;
};

// A link, not a fetch: the whole page has to go to Google.
export const googleLoginUrl = `${API_URL}/auth/google/login`;

export async function fetchCurrentUser(): Promise<CurrentUser | null> {
  const response = await fetch(`${API_URL}/me`, { credentials: 'include' });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`GET /me failed: ${response.status}`);
  return response.json();
}

export async function logOut() {
  const response = await fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!response.ok) throw new Error(`Logout failed: ${response.status}`);
}

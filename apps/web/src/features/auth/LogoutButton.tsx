import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { logOut } from './auth.api';

type LogoutButtonProps = {
  onLoggedOut: () => void;
};

export function LogoutButton({ onLoggedOut }: LogoutButtonProps) {
  const [failed, setFailed] = useState(false);

  async function handleClick() {
    setFailed(false);
    try {
      await logOut();
      onLoggedOut();
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="flex items-center gap-4">
      {failed && <p className="text-sm">You're still logged in. Try again.</p>}
      <Button variant="secondary" size="sm" onClick={handleClick}>
        Log out
      </Button>
    </div>
  );
}

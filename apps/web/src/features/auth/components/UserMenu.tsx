import { ChevronsUpDownIcon, LogOutIcon, SettingsIcon } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { SidebarMenuButton } from '@/shared/ui/sidebar';
import { logOut } from '../api/auth.api';

type UserMenuProps = {
  name: string;
  onLoggedOut: () => void;
};

export function UserMenu({ name, onLoggedOut }: UserMenuProps) {
  const [failed, setFailed] = useState(false);

  async function handleLogOut() {
    setFailed(false);
    try {
      await logOut();
      onLoggedOut();
    } catch {
      setFailed(true);
    }
  }

  return (
    <>
      {failed && (
        <p role="alert" className="px-2 text-sm">
          You're still logged in. Try again.
        </p>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger render={<SidebarMenuButton />}>
          <span className="flex-1 truncate">{name}</span>
          <ChevronsUpDownIcon aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top">
          <DropdownMenuItem render={<Link to="/settings" />}>
            <SettingsIcon aria-hidden="true" />
            Settings
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleLogOut}>
            <LogOutIcon aria-hidden="true" />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

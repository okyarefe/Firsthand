import { cn } from 'cn';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { UserMenu } from './features/auth/components/UserMenu';
import { SideMenu } from './features/requests/components/SideMenu';
import { buttonVariants } from './shared/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from './shared/ui/sidebar';

type AppSidebarProps = {
  userName: string;
  onLoggedOut: () => void;
};

export function AppSidebar({ userName, onLoggedOut }: AppSidebarProps) {
  const location = useLocation();
  const { setOpenMobile } = useSidebar();

  useEffect(() => {
    setOpenMobile(false);
  }, [location.key, setOpenMobile]);

  return (
    <Sidebar>
      <SidebarHeader className="gap-3 p-3">
        <Link
          to="/"
          className="flex min-h-11 items-center self-start px-1 font-display text-lg font-semibold"
        >
          Firsthand
        </Link>
        <Link
          to="/requests/new"
          className={cn(
            buttonVariants({
              variant:
                location.pathname === '/requests/new' ? 'secondary' : 'default',
            }),
          )}
        >
          Request a video
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SideMenu />
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <UserMenu name={userName} onLoggedOut={onLoggedOut} />
      </SidebarFooter>
    </Sidebar>
  );
}

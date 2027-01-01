import { useQueryClient } from '@tanstack/react-query';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Navigate, Outlet, useLocation } from 'react-router';
import { AppSidebar } from './AppSidebar';
import { useCurrentUser } from './features/auth/hooks/useCurrentUser';
import { ConnectionFailed } from './shared/ConnectionFailed';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from './shared/ui/sidebar';

export function AppLayout() {
  const { status, user, clearUser } = useCurrentUser();
  const location = useLocation();
  const queryClient = useQueryClient();

  // The next person to log in must not see this user's data.
  function handleLoggedOut() {
    clearUser();
    queryClient.clear();
  }

  if (status === 'loading') {
    return <p className="p-page">One moment...</p>;
  }
  if (status === 'failed') {
    return <ConnectionFailed />;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <ErrorBoundary fallback={<ConnectionFailed />}>
      <Suspense fallback={<p className="p-page">One moment...</p>}>
        <SidebarProvider open>
          <AppSidebar userName={user.name} onLoggedOut={handleLoggedOut} />
          <SidebarInset>
            <header className="flex items-center gap-2 border-b px-3 py-2 md:hidden">
              <SidebarTrigger />
              <p className="font-display text-lg font-semibold">Firsthand</p>
            </header>
            <div className="w-full max-w-4xl p-page">
              {/* The key makes every visit start fresh, so Request a video always opens an empty form */}
              <Outlet key={location.key} context={user} />
            </div>
          </SidebarInset>
        </SidebarProvider>
      </Suspense>
    </ErrorBoundary>
  );
}

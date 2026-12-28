import { Navigate, Outlet, useLocation } from 'react-router';
import { AppSidebar } from './AppSidebar';
import { useCurrentUser } from './features/auth/hooks/useCurrentUser';
import { Button } from './shared/ui/button';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from './shared/ui/sidebar';

export function AppLayout() {
  const { status, user, clearUser } = useCurrentUser();
  const location = useLocation();

  if (status === 'loading') {
    return <p className="p-page">One moment...</p>;
  }
  if (status === 'failed') {
    return (
      <main className="flex flex-col items-start gap-6 p-page">
        <p>We can't reach Firsthand right now. Try again in a moment.</p>
        <Button onClick={() => window.location.reload()}>Try again</Button>
      </main>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <SidebarProvider open>
      <AppSidebar userName={user.name} onLoggedOut={clearUser} />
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
  );
}

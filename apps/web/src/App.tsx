import { LoginPage } from './features/auth/LoginPage';
import { LogoutButton } from './features/auth/LogoutButton';
import { useCurrentUser } from './features/auth/useCurrentUser';
import { Recorder } from './features/recorder/Recorder';
import { Button } from './shared/ui/button';

function App() {
  const { status, user, clearUser } = useCurrentUser();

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
    return <LoginPage />;
  }

  return (
    <>
      <header className="flex items-center justify-between gap-4 border-b px-page py-3">
        <p className="text-sm">{user.name}</p>
        <LogoutButton onLoggedOut={clearUser} />
      </header>
      <Recorder />
    </>
  );
}

export default App;

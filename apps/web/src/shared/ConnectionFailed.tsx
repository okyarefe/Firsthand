import { Button } from './ui/button';

export function ConnectionFailed() {
  return (
    <main className="flex flex-col items-start gap-6 p-page">
      <p>We can't reach Firsthand right now. Try again in a moment.</p>
      <Button onClick={() => window.location.reload()}>Try again</Button>
    </main>
  );
}

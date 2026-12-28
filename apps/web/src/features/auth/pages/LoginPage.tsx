import { Navigate, useSearchParams } from 'react-router';
import { SplitLayout } from '@/shared/SplitLayout';
import { buttonVariants } from '@/shared/ui/button';
import { googleLoginUrl } from '../api/auth.api';
import { useCurrentUser } from '../hooks/useCurrentUser';

export function LoginPage() {
  const { user } = useCurrentUser();
  const [searchParams] = useSearchParams();

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <SplitLayout
      mint={
        <div className="flex flex-col gap-6">
          <h1 className="font-display text-title">Log in to Firsthand</h1>
          <p className="text-lg">
            You send a link, someone records their screen, you get the video.
          </p>
        </div>
      }
      white={
        <div className="flex flex-col items-start gap-6">
          {searchParams.has('failed') && <p>We couldn't log you in. Try again.</p>}
          <a href={googleLoginUrl} className={buttonVariants({ size: 'lg' })}>
            Log in with Google
          </a>
          <p className="text-sm text-muted-foreground">
            We only use your name and email. You don't need a password.
          </p>
        </div>
      }
    />
  );
}

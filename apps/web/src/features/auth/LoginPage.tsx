import { SplitLayout } from '@/shared/SplitLayout';
import { buttonVariants } from '@/shared/ui/button';
import { googleLoginUrl } from './auth.api';

export function LoginPage() {
  const loginFailed =
    new URLSearchParams(window.location.search).get('login') === 'failed';

  return (
    <SplitLayout
      mint={
        <div className="flex flex-col gap-6">
          <h1 className="text-title">Log in to Firsthand</h1>
          <p className="text-lg">
            You send a link, someone records their screen, you get the video.
          </p>
        </div>
      }
      white={
        <div className="flex flex-col items-start gap-6">
          {loginFailed && <p>We couldn't log you in. Try again.</p>}
          <a href={googleLoginUrl} className={buttonVariants()}>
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

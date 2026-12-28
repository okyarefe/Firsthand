import { Link } from 'react-router';
import { SplitLayout } from './shared/SplitLayout';
import { buttonVariants } from './shared/ui/button';

export function NotFoundPage() {
  return (
    <SplitLayout
      mint={<h1 className="font-display text-title">This page doesn't exist</h1>}
      white={
        <div className="flex flex-col items-start gap-6">
          <p>Check the address, or go back to the start.</p>
          <Link to="/" className={buttonVariants()}>
            Go to the start
          </Link>
        </div>
      }
    />
  );
}

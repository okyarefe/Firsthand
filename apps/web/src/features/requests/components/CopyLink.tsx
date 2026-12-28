import { useState } from 'react';
import { Button } from '@/shared/ui/button';

type CopyLinkProps = {
  link: string;
  variant?: 'default' | 'secondary';
};

export function CopyLink({ link, variant = 'default' }: CopyLinkProps) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(link);
      setState('copied');
    } catch {
      setState('failed');
    }
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-sm break-all text-muted-foreground">{link}</p>
      <Button variant={variant} onClick={handleClick}>
        {/* Both texts take the same space, so the button keeps its size */}
        <span className="grid justify-items-center *:col-start-1 *:row-start-1">
          <span className={state === 'copied' ? 'invisible' : ''}>
            Copy link
          </span>
          <span className={state === 'copied' ? '' : 'invisible'}>Copied</span>
        </span>
      </Button>
      {state === 'failed' && (
        <p className="text-sm">
          We couldn't copy it. Select the link above and copy it yourself.
        </p>
      )}
    </div>
  );
}

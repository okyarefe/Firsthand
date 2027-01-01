import { PlayIcon } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/shared/ui/badge';
import type { Recording } from '../types';
import { formatDay } from '../utils/formatDay';
import { formatLength } from '../utils/formatLength';

type VideoRowProps = {
  recording: Recording;
  startOpen: boolean;
};

export function VideoRow({ recording, startOpen }: VideoRowProps) {
  const [open, setOpen] = useState(startOpen);

  return (
    <li className="flex flex-col gap-4 border-b py-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="group flex items-center gap-4 text-left"
      >
        <span className="flex h-14 w-24 shrink-0 items-center justify-center rounded-lg bg-mint-soft">
          <PlayIcon className="size-4" aria-hidden="true" />
        </span>
        <span className="flex flex-col items-start gap-0">
          <span className="font-medium group-hover:underline">
            Video from {formatDay(recording.uploadedAt)}
          </span>
          <span className="text-sm text-muted-foreground">
            {formatLength(recording.length)}
          </span>
        </span>
        {!recording.watchedAt && <Badge>New</Badge>}
      </button>
      {open && (
        <div className="flex aspect-video w-full max-w-3xl items-center justify-center rounded-lg bg-mint-soft p-6 text-center">
          The video plays here
        </div>
      )}
    </li>
  );
}

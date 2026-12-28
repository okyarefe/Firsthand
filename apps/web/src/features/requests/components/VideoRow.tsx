import { PlayIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '@/shared/ui/badge';
import type { Video } from '../types';
import { formatDay } from '../utils/formatDay';

type VideoRowProps = {
  video: Video;
  startOpen: boolean;
  onWatch: () => void;
};

export function VideoRow({ video, startOpen, onWatch }: VideoRowProps) {
  const [open, setOpen] = useState(startOpen);

  useEffect(() => {
    if (open && !video.watched) onWatch();
  }, [open, video.watched, onWatch]);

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
            Video from {formatDay(video.receivedAt)}
          </span>
          <span className="text-sm text-muted-foreground">{video.length}</span>
        </span>
        {!video.watched && (
          <Badge>New</Badge>
        )}
      </button>
      {open && (
        <div className="flex aspect-video w-full max-w-3xl items-center justify-center rounded-lg bg-mint-soft p-6 text-center">
          The video plays here
        </div>
      )}
    </li>
  );
}

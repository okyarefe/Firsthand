import { PlayIcon } from 'lucide-react';
import { Link } from 'react-router';
import { getCustomerLabel } from '../utils/customers';
import type { Request, Video } from '../types';
import { formatDay } from '../utils/formatDay';

export type NewVideo = {
  request: Request;
  video: Video;
};

export function NewVideoList({ newVideos }: { newVideos: NewVideo[] }) {
  return (
    <ul className="border-t">
      {newVideos.map(({ request, video }) => (
        <li key={video.id} className="border-b">
          <Link
            to={`/requests/${request.id}`}
            state={{ openVideo: video.id }}
            className="group flex items-center gap-4 py-3"
          >
            <span className="flex h-14 w-24 shrink-0 items-center justify-center rounded-lg bg-mint-soft">
              <PlayIcon className="size-4" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="font-semibold group-hover:underline">
                {getCustomerLabel(request.customer)}
              </span>
              <span>{request.question}</span>
              <span className="text-sm text-muted-foreground">
                {video.length}, sent {formatDay(video.receivedAt)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

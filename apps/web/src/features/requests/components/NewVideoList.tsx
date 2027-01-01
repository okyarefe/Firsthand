import { PlayIcon } from 'lucide-react';
import { Link } from 'react-router';
import { getCustomerLabel } from '../utils/customers';
import type { Question, Recording, Request } from '../types';
import { formatDay } from '../utils/formatDay';
import { formatLength } from '../utils/formatLength';

export type NewVideo = {
  request: Request;
  question: Question;
  recording: Recording;
};

export function NewVideoList({ newVideos }: { newVideos: NewVideo[] }) {
  return (
    <ul className="border-t">
      {newVideos.map(({ request, question, recording }) => (
        <li key={recording.id} className="border-b">
          <Link
            to={`/requests/${request.id}`}
            state={{ openVideo: recording.id }}
            className="group flex items-center gap-4 py-3"
          >
            <span className="flex h-14 w-24 shrink-0 items-center justify-center rounded-lg bg-mint-soft">
              <PlayIcon className="size-4" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="font-semibold group-hover:underline">
                {getCustomerLabel(request.customer)}
              </span>
              <span>{question.text}</span>
              <span className="text-sm text-muted-foreground">
                {formatLength(recording.length)}, sent{' '}
                {formatDay(recording.uploadedAt)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

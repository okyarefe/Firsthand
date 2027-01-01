import { ClockIcon, Link2OffIcon, PlayIcon } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '@/shared/ui/badge';
import { getCustomerLabel } from '../utils/customers';
import type { Request } from '../types';
import {
  countNewVideos,
  getRecordings,
  getTitle,
  lastActivity,
} from '../utils/requests';
import { formatDay } from '../utils/formatDay';

type RequestListProps = {
  title: string;
  requests: Request[];
  showCustomer?: boolean;
};

function RequestImage({ request }: { request: Request }) {
  const boxClass =
    'flex h-14 w-24 shrink-0 items-center justify-center rounded-lg';

  if (getRecordings(request).length > 0) {
    return (
      <span className={`${boxClass} bg-mint-soft`}>
        <PlayIcon className="size-4" aria-hidden="true" />
      </span>
    );
  }

  const Icon = request.turnedOffAt ? Link2OffIcon : ClockIcon;
  return (
    <span className={`${boxClass} border border-dashed border-input`}>
      <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
    </span>
  );
}

function getNote(request: Request) {
  const day = formatDay(lastActivity(request));
  const videos = getRecordings(request).length;
  if (videos === 0) return `Created ${day}`;
  const amount = videos === 1 ? '1 video' : `${videos} videos`;
  return `${amount}, last one ${day}`;
}

export function RequestList({
  title,
  requests,
  showCustomer = true,
}: RequestListProps) {
  if (requests.length === 0) return null;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-baseline gap-2 text-base font-semibold">
        {title}
        <span className="text-sm font-normal text-muted-foreground">
          {requests.length}
        </span>
      </h2>
      <ul className="border-t">
        {requests.map((request) => (
          <li key={request.id} className="border-b">
            <Link
              to={`/requests/${request.id}`}
              className="group flex items-center gap-4 py-3"
            >
              <RequestImage request={request} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex flex-wrap items-center gap-x-3">
                  <span className="font-semibold group-hover:underline">
                    {showCustomer
                      ? getCustomerLabel(request.customer)
                      : getTitle(request)}
                  </span>
                  {countNewVideos(request) > 0 && (
                    <Badge>New</Badge>
                  )}
                </span>
                {showCustomer && <span>{getTitle(request)}</span>}
                <span className="text-sm text-muted-foreground">
                  {getNote(request)}
                  {request.turnedOffAt && ' · Link is off'}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

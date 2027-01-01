import type { Request } from '../types';
import { countNewVideos, isWaiting } from '../utils/requests';
import { RequestList } from './RequestList';

type GroupedRequestsProps = {
  requests: Request[];
  showCustomer?: boolean;
};

export function GroupedRequests({
  requests,
  showCustomer,
}: GroupedRequestsProps) {
  const toWatch = requests.filter((request) => countNewVideos(request) > 0);
  const waiting = requests.filter(
    (request) => isWaiting(request) && !toWatch.includes(request),
  );
  const done = requests.filter(
    (request) => !toWatch.includes(request) && !waiting.includes(request),
  );

  return (
    <div className="flex flex-col gap-9">
      <RequestList
        title="New videos to watch"
        requests={toWatch}
        showCustomer={showCustomer}
      />
      <RequestList
        title="Waiting for a video"
        requests={waiting}
        showCustomer={showCustomer}
      />
      <RequestList title="Done" requests={done} showCustomer={showCustomer} />
    </div>
  );
}

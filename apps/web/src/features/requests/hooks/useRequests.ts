import { useSuspenseQuery } from '@tanstack/react-query';
import { requestsQuery } from '../api/queries';
import { lastActivity } from '../utils/requests';

export function useRequests() {
  const { data } = useSuspenseQuery(requestsQuery);
  return data.toSorted(
    (a, b) => lastActivity(b).getTime() - lastActivity(a).getTime(),
  );
}

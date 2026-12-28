import { useRequests } from '../hooks/useRequests';
import { GroupedRequests } from '../components/GroupedRequests';

export function RequestsPage() {
  const requests = useRequests();

  return (
    <div className="flex flex-col gap-7">
      <h1 className="text-heading">All requests</h1>
      {requests.length === 0 && <p>You haven't created any requests yet.</p>}
      <GroupedRequests requests={requests} />
    </div>
  );
}

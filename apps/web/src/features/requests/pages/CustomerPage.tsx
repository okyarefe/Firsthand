import { cn } from 'cn';
import { Link, useParams } from 'react-router';
import { buttonVariants } from '@/shared/ui/button';
import { getCustomerLabel } from '../utils/customers';
import { useCustomers } from '../hooks/useCustomers';
import { useRequests } from '../hooks/useRequests';
import { GroupedRequests } from '../components/GroupedRequests';

export function CustomerPage() {
  const { id } = useParams();
  const customer = useCustomers().find((item) => item.id === id);
  const requests = useRequests().filter((item) => item.customer.id === id);

  if (!customer) {
    return <h1 className="text-heading">We can't find this customer</h1>;
  }

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-heading">{getCustomerLabel(customer)}</h1>
          {customer.email && (
            <a
              href={`mailto:${customer.email}`}
              className="break-all text-muted-foreground underline underline-offset-4"
            >
              {customer.email}
            </a>
          )}
        </div>
        <Link
          to={`/requests/new?customer=${customer.id}`}
          className={cn(buttonVariants({ variant: 'secondary' }))}
        >
          Request a video from {customer.name}
        </Link>
      </div>
      {requests.length > 0 ? (
        <GroupedRequests requests={requests} showCustomer={false} />
      ) : (
        <p>You haven't requested a video from {customer.name} yet.</p>
      )}
    </div>
  );
}

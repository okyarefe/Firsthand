import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { AddCustomerDialog } from '../components/AddCustomerDialog';
import {
  type CustomerSummary,
  customerPath,
  getCustomerLabel,
  matchesSearch,
  sortByName,
  summarizeCustomers,
} from '../utils/customers';
import { useCustomers } from '../hooks/useCustomers';
import { useRequests } from '../hooks/useRequests';

function CustomerStatus({ summary }: { summary: CustomerSummary }) {
  if (summary.newVideos > 0) return <Badge>{summary.newVideos} new</Badge>;
  if (summary.requests === 0) return null;
  return summary.waiting ? 'Waiting' : 'Done';
}

function formatRequests(count: number) {
  if (count === 0) return 'No requests';
  return count === 1 ? '1 request' : `${count} requests`;
}

export function CustomersPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const customers = summarizeCustomers(
    sortByName(useCustomers()),
    useRequests(),
  );
  const found = customers.filter(({ customer }) =>
    matchesSearch(customer, search),
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-heading">Customers</h1>
        {customers.length > 0 && (
          <Button variant="secondary" onClick={() => setAdding(true)}>
            Add customer
          </Button>
        )}
      </div>
      {customers.length === 0 ? (
        <div className="flex max-w-lg flex-col items-start gap-5">
          <p>
            You don't have any customers yet. Add the people you work with, then
            choose one when you request a video. You see all their videos on
            their page.
          </p>
          <Button variant="secondary" onClick={() => setAdding(true)}>
            Add your first customer
          </Button>
        </div>
      ) : (
        <>
          <Input
            type="search"
            aria-label="Find a customer"
            placeholder="Find a customer by name or project"
            className="max-w-sm"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <p role="status" className="text-sm text-muted-foreground">
            {found.length === 0
              ? `No customer matches "${search.trim()}".`
              : `${found.length} ${found.length === 1 ? 'customer' : 'customers'}`}
          </p>
        </>
      )}
      {found.length > 0 && (
        <ul className="border-t">
          {found.map((summary) => (
            <li key={summary.customer.id} className="border-b">
              <Link
                to={customerPath(summary.customer)}
                className="group flex min-h-12 items-center gap-4 py-2"
              >
                <span className="min-w-0 flex-1 truncate font-medium group-hover:underline">
                  {getCustomerLabel(summary.customer)}
                </span>
                <span className="w-16 shrink-0 text-sm text-muted-foreground">
                  <CustomerStatus summary={summary} />
                </span>
                <span className="w-20 shrink-0 text-right text-sm text-muted-foreground">
                  {formatRequests(summary.requests)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <AddCustomerDialog
        open={adding}
        onOpenChange={setAdding}
        startName=""
        onSaved={(customer) => navigate(customerPath(customer))}
      />
    </div>
  );
}

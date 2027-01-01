import { type FormEvent, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button } from '@/shared/ui/button';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import { AddCustomerDialog } from '../components/AddCustomerDialog';
import { CopyLink } from '../components/CopyLink';
import { CustomerPicker } from '../components/CustomerPicker';
import { useCreateRequest } from '../hooks/useCreateRequest';
import { useCustomers } from '../hooks/useCustomers';
import type { Customer } from '../types';

export function NewRequestPage() {
  const customers = useCustomers();
  const createRequest = useCreateRequest();
  const created = createRequest.data;
  const [searchParams] = useSearchParams();
  const [customer, setCustomer] = useState<Customer | null>(
    () =>
      customers.find((item) => item.id === searchParams.get('customer')) ??
      null,
  );
  const [question, setQuestion] = useState('');
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!customer) return;
    createRequest.mutate({
      customerId: customer.id,
      question: question.trim(),
    });
  }

  function openAddCustomer(name: string) {
    setNewName(name);
    setAdding(true);
  }

  function handleCustomerSaved(saved: Customer) {
    setCustomer(saved);
    setAdding(false);
  }

  if (created) {
    return (
      <div className="flex max-w-xl flex-col gap-8">
        <div className="flex flex-col gap-3">
          <h1 className="text-heading">Your link is ready</h1>
          <p className="text-lg">
            Send it to {created.customer.name}. They don't need an account.
          </p>
        </div>
        <CopyLink link={created.link} />
        <Link
          to={`/requests/${created.id}`}
          className="flex min-h-11 items-center self-start underline underline-offset-4"
        >
          See this request
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-7">
      <h1 className="text-heading">Request a video</h1>
      <form
        onSubmit={handleSubmit}
        className="flex max-w-lg flex-col items-start gap-8"
      >
        {customers.length === 0 ? (
          <div className="flex flex-col items-start gap-2">
            <p className="font-medium">Customer</p>
            <p className="text-muted-foreground">
              Who should record the video for you?
            </p>
            <Button
              variant="secondary"
              className="mt-1"
              onClick={() => openAddCustomer('')}
            >
              Add your first customer
            </Button>
          </div>
        ) : (
          <div className="flex w-full flex-col gap-2">
            <Label htmlFor="customer">Customer</Label>
            <CustomerPicker
              id="customer"
              value={customer}
              onChange={setCustomer}
              onAddNew={openAddCustomer}
            />
          </div>
        )}
        <div className="flex w-full flex-col gap-2">
          <Label htmlFor="question">What do you want to see?</Label>
          <Textarea
            id="question"
            maxLength={300}
            required
            aria-describedby="question-help"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
          <p id="question-help" className="text-sm text-muted-foreground">
            They see this when they open the link.
          </p>
        </div>
        {createRequest.isError && (
          <p role="alert" className="text-sm">
            We couldn't create the link. Try again.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-6">
          <Button
            type="submit"
            disabled={!customer || !question.trim() || createRequest.isPending}
          >
            {createRequest.isPending ? 'Creating...' : 'Create link'}
          </Button>
          <Link
            to="/requests"
            className="flex min-h-11 items-center underline underline-offset-4"
          >
            Cancel
          </Link>
        </div>
      </form>
      {/* Outside the form, because saving a customer would also submit the request */}
      <AddCustomerDialog
        open={adding}
        onOpenChange={setAdding}
        startName={newName}
        onSaved={handleCustomerSaved}
      />
    </div>
  );
}

import { type FormEvent, useState } from 'react';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { useCreateCustomer } from '../hooks/useCreateCustomer';
import type { Customer } from '../types';

type AddCustomerFormProps = {
  startName: string;
  onSaved: (customer: Customer) => void;
};

type AddCustomerDialogProps = AddCustomerFormProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function Optional() {
  return <span className="font-normal text-muted-foreground">(optional)</span>;
}

function AddCustomerForm({ startName, onSaved }: AddCustomerFormProps) {
  const createCustomer = useCreateCustomer();
  const [name, setName] = useState(startName);
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    createCustomer.mutate(
      {
        name: name.trim(),
        company: company.trim(),
        email: email.trim(),
      },
      { onSuccess: (customer) => onSaved(customer) },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="customer-name">Name</Label>
        <Input
          id="customer-name"
          autoComplete="off"
          maxLength={80}
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="customer-company">
          Company or project <Optional />
        </Label>
        <Input
          id="customer-company"
          autoComplete="off"
          maxLength={80}
          value={company}
          onChange={(event) => setCompany(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="customer-email">
          Email <Optional />
        </Label>
        <Input
          id="customer-email"
          type="email"
          autoComplete="off"
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      {createCustomer.isError && (
        <p role="alert" className="text-sm">
          We couldn't save this customer. Try again.
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-3 pt-1">
        <DialogClose render={<Button variant="secondary" />}>
          Cancel
        </DialogClose>
        <Button
          type="submit"
          disabled={!name.trim() || createCustomer.isPending}
        >
          {createCustomer.isPending ? 'Saving...' : 'Save customer'}
        </Button>
      </div>
    </form>
  );
}

export function AddCustomerDialog({
  open,
  onOpenChange,
  startName,
  onSaved,
}: AddCustomerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a customer</DialogTitle>
          <DialogDescription>
            We save them, so you can choose them again next time. Only you see
            this.
          </DialogDescription>
        </DialogHeader>
        <AddCustomerForm startName={startName} onSaved={onSaved} />
      </DialogContent>
    </Dialog>
  );
}

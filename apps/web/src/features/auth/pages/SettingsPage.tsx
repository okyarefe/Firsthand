import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { Button } from '@/shared/ui/button';
import type { CurrentUser } from '../api/auth.api';

export function SettingsPage() {
  const user = useOutletContext<CurrentUser>();
  const [upgradeClicked, setUpgradeClicked] = useState(false);

  return (
    <div className="flex flex-col gap-7">
      <h1 className="text-heading">Settings</h1>
      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Profile</h2>
        <dl className="border-t *:flex *:flex-col *:border-b *:py-3 sm:*:flex-row [&_dt]:w-40 [&_dt]:shrink-0 [&_dt]:text-muted-foreground">
          <div>
            <dt>Name</dt>
            <dd>{user.name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd className="break-all">{user.email}</dd>
          </div>
        </dl>
        <p className="text-sm text-muted-foreground">
          Your name and email come from your Google account.
        </p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Plan</h2>
        <div className="flex flex-wrap items-center justify-between gap-4 border-y py-3">
          <p>You're on the Free plan.</p>
          <Button variant="secondary" onClick={() => setUpgradeClicked(true)}>
            Upgrade plan
          </Button>
        </div>
        <p role="status" className="text-sm text-muted-foreground">
          {upgradeClicked && "Paid plans aren't ready yet."}
        </p>
      </section>
    </div>
  );
}

import {
  AuthenticationStorage,
  type OidcStateStore,
  type OidcTransaction,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { desc, eq, lte } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { oidcLogins } from '../db/schema.js';

// Anyone can start a login, so the table needs a limit.
const MAX_PENDING_LOGINS = 100_000;

@Injectable()
export class OidcLoginsRepository implements OidcStateStore {
  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ oidcStates: this });
  }

  async saveOidcState({ link, ...login }: OidcTransaction) {
    await this.db.insert(oidcLogins).values({
      ...login,
      linkUserId: link?.userId,
      linkSessionId: link?.sessionId,
    });
    await this.deleteOldLogins(login.createdAt);
  }

  // Deletes and returns the row in one query, so a login can finish only once.
  async consumeOidcState(state: string): Promise<OidcTransaction | undefined> {
    const [row] = await this.db
      .delete(oidcLogins)
      .where(eq(oidcLogins.state, state))
      .returning();
    if (!row) return undefined;

    const { linkUserId, linkSessionId, nonce, redirectTo, ...login } = row;
    return {
      ...login,
      nonce: nonce ?? undefined,
      redirectTo: redirectTo ?? undefined,
      link:
        linkUserId && linkSessionId
          ? { userId: linkUserId, sessionId: linkSessionId }
          : undefined,
    };
  }

  private async deleteOldLogins(now: Date) {
    await this.db.delete(oidcLogins).where(lte(oidcLogins.expiresAt, now));

    const [firstOverLimit] = await this.db
      .select({ expiresAt: oidcLogins.expiresAt })
      .from(oidcLogins)
      .orderBy(desc(oidcLogins.expiresAt))
      .limit(1)
      .offset(MAX_PENDING_LOGINS);
    if (firstOverLimit) {
      await this.db
        .delete(oidcLogins)
        .where(lte(oidcLogins.expiresAt, firstOverLimit.expiresAt));
    }
  }
}

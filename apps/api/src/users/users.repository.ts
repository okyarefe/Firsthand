import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { type User, users } from '../db/schema.js';

export type ExternalAccount = Pick<
  User,
  'provider' | 'providerId' | 'email' | 'name'
>;

@Injectable()
export class UsersRepository {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async findById(id: string) {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user ?? null;
  }

  async upsertByProvider(account: ExternalAccount) {
    const [user] = await this.db
      .insert(users)
      .values(account)
      .onConflictDoUpdate({
        target: [users.provider, users.providerId],
        set: { email: account.email, name: account.name },
      })
      .returning();
    return user;
  }
}

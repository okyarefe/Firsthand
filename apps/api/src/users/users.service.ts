import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { type User, users } from '../db/schema.js';

@Injectable()
export class UsersService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async findById(id: string) {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user ?? null;
  }

  async findOrCreate(account: Pick<User, 'googleId' | 'email' | 'name'>) {
    const [user] = await this.db
      .insert(users)
      .values(account)
      .onConflictDoUpdate({
        target: users.googleId,
        set: { email: account.email, name: account.name },
      })
      .returning();
    return user;
  }
}

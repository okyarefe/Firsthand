import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { customers } from '../db/schema.js';
import type { CreateCustomer } from './create-customer.schema.js';

const customerColumns = {
  id: customers.id,
  name: customers.name,
  company: customers.company,
  email: customers.email,
  createdAt: customers.createdAt,
};

@Injectable()
export class CustomersRepository {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async create(userId: string, customer: CreateCustomer) {
    const [created] = await this.db
      .insert(customers)
      .values({ ...customer, userId })
      .returning(customerColumns);
    return created;
  }

  findByUser(userId: string) {
    return this.db
      .select(customerColumns)
      .from(customers)
      .where(eq(customers.userId, userId))
      .orderBy(asc(customers.name), asc(customers.createdAt));
  }

  async findOne(userId: string, id: string) {
    const [customer] = await this.db
      .select(customerColumns)
      .from(customers)
      .where(and(eq(customers.id, id), eq(customers.userId, userId)));
    return customer ?? null;
  }
}

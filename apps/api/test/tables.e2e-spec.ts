import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { AppModule } from './../src/app.module.js';
import {
  customers,
  questions,
  recordings,
  requests,
  users,
} from './../src/db/schema.js';

// PostgreSQL's own error codes
const DUPLICATE = { cause: { code: '23505' } };
const MISSING_PARENT = { cause: { code: '23503' } };

describe('Tables (e2e)', () => {
  let app: INestApplication;
  let db: NodePgDatabase;
  let userId: string;
  let customerId: string;

  const addCustomer = async (name: string) => {
    const [customer] = await db
      .insert(customers)
      .values({ userId, name })
      .returning();
    return customer;
  };

  const addRequest = async (codeHash: string = randomUUID()) => {
    const [request] = await db
      .insert(requests)
      .values({ customerId, codeHash, codeEncrypted: 'test' })
      .returning();
    return request;
  };

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    db = app.get<NodePgDatabase>(getDrizzleToken());
    const [user] = await db
      .insert(users)
      .values({
        provider: 'google',
        providerId: `test-${randomUUID()}`,
        email: 'test@example.com',
        name: 'Test User',
      })
      .returning();
    userId = user.id;
    customerId = (await addCustomer('Jack')).id;
  });

  afterEach(async () => {
    await db.delete(requests).where(eq(requests.customerId, customerId));
    await db.delete(customers).where(eq(customers.userId, userId));
    await db.delete(users).where(eq(users.id, userId));
    await app.close();
  });

  it('allow two customers with the same name', async () => {
    const second = await addCustomer('Jack');
    expect(second.id).not.toBe(customerId);
  });

  it('refuse two requests with the same link code', async () => {
    const { codeHash } = await addRequest();
    await expect(addRequest(codeHash)).rejects.toMatchObject(DUPLICATE);
  });

  it('keep each recording with its own question', async () => {
    const request = await addRequest();
    const [first, second] = await db
      .insert(questions)
      .values([
        { requestId: request.id, text: 'Please show me the button' },
        { requestId: request.id, text: 'Now the purchase' },
      ])
      .returning();
    await db.insert(recordings).values([
      { questionId: first.id, fileKey: 'first' },
      { questionId: second.id, fileKey: 'second' },
    ]);

    const found = await db
      .select({ text: questions.text, fileKey: recordings.fileKey })
      .from(recordings)
      .innerJoin(questions, eq(questions.id, recordings.questionId))
      .innerJoin(requests, eq(requests.id, questions.requestId))
      .innerJoin(customers, eq(customers.id, requests.customerId))
      .where(eq(customers.userId, userId))
      .orderBy(recordings.fileKey);

    for (const { id } of [first, second]) {
      await db.delete(recordings).where(eq(recordings.questionId, id));
    }
    await db.delete(questions).where(eq(questions.requestId, request.id));

    expect(found).toEqual([
      { text: 'Please show me the button', fileKey: 'first' },
      { text: 'Now the purchase', fileKey: 'second' },
    ]);
  });

  it('refuse a row whose parent does not exist', async () => {
    const missing = randomUUID();
    const inserts = [
      db.insert(customers).values({ userId: missing, name: 'Jack' }),
      db.insert(requests).values({
        customerId: missing,
        codeHash: missing,
        codeEncrypted: 'test',
      }),
      db.insert(questions).values({ requestId: missing, text: 'test' }),
      db.insert(recordings).values({ questionId: missing, fileKey: 'test' }),
    ];
    for (const insert of inserts) {
      await expect(insert).rejects.toMatchObject(MISSING_PARENT);
    }
  });
});

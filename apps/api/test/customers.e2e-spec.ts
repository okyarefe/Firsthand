import { randomUUID } from 'node:crypto';
import { SessionService } from '@nestjs/authentication';
import { INestApplication } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { eq, inArray } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { customers, sessions, users } from './../src/db/schema.js';

describe('Customers (e2e)', () => {
  let app: INestApplication<App>;
  let db: NodePgDatabase;
  let alice: { id: string; cookie: string };
  let bob: { id: string; cookie: string };

  const logIn = async (name: string) => {
    const [user] = await db
      .insert(users)
      .values({
        provider: 'google',
        providerId: `test-${randomUUID()}`,
        email: `${name}@example.com`,
        name,
      })
      .returning();
    const issued = await app.get(SessionService).create(user.id);
    return { id: user.id, cookie: issued.cookie.split(';')[0] };
  };

  const addCustomer = (cookie: string, body: object) =>
    request(app.getHttpServer())
      .post('/customers')
      .set('Cookie', cookie)
      .send(body);

  const listCustomers = (cookie: string) =>
    request(app.getHttpServer()).get('/customers').set('Cookie', cookie);

  const savedFor = (userId: string) =>
    db.select().from(customers).where(eq(customers.userId, userId));

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    db = app.get<NodePgDatabase>(getDrizzleToken());
    alice = await logIn('alice');
    bob = await logIn('bob');
  });

  afterEach(async () => {
    const ids = [alice.id, bob.id];
    await db.delete(customers).where(inArray(customers.userId, ids));
    await db.delete(sessions).where(inArray(sessions.userId, ids));
    await db.delete(users).where(inArray(users.id, ids));
    await app.close();
  });

  it('refuse a visitor who is not logged in', async () => {
    const server = app.getHttpServer();
    const name = `visitor-${randomUUID()}`;
    await request(server).get('/customers').expect(401);
    await request(server).post('/customers').send({ name }).expect(401);

    const saved = await db
      .select()
      .from(customers)
      .where(eq(customers.name, name));
    expect(saved).toEqual([]);
  });

  it('save a customer for the logged-in user', async () => {
    const jack = { name: 'Jack', company: 'Acme', email: 'jack@example.com' };
    const response = await addCustomer(alice.cookie, jack).expect(201);

    expect(response.body).toEqual({
      ...jack,
      id: expect.any(String),
      createdAt: expect.any(String),
    });
    expect(await savedFor(alice.id)).toMatchObject([jack]);
  });

  it('save empty optional fields as null', async () => {
    await addCustomer(alice.cookie, { name: 'Jack' }).expect(201);
    await addCustomer(alice.cookie, {
      name: 'Jack',
      company: '',
      email: '',
    }).expect(201);

    const empty = { name: 'Jack', company: null, email: null };
    expect(await savedFor(alice.id)).toMatchObject([empty, empty]);
  });

  it.each([
    ['no name', {}],
    ['a name of only spaces', { name: '   ' }],
    ['a name that is too long', { name: 'a'.repeat(81) }],
    ['a wrong email', { name: 'Jack', email: 'not-an-email' }],
  ])('refuse %s', async (_, body) => {
    await addCustomer(alice.cookie, body).expect(400);
    expect(await savedFor(alice.id)).toEqual([]);
  });

  it('list only the customers of the logged-in user, by name', async () => {
    await addCustomer(alice.cookie, { name: 'Tom' }).expect(201);
    await addCustomer(alice.cookie, { name: 'Jack' }).expect(201);
    await addCustomer(bob.cookie, { name: 'Sara' }).expect(201);

    const names = async (cookie: string) => {
      const { body } = await listCustomers(cookie).expect(200);
      return body.map((customer: { name: string }) => customer.name);
    };
    expect(await names(alice.cookie)).toEqual(['Jack', 'Tom']);
    expect(await names(bob.cookie)).toEqual(['Sara']);
  });

  it('ignore a user id sent in the body', async () => {
    await addCustomer(alice.cookie, { name: 'Jack', userId: bob.id }).expect(
      201,
    );
    expect(await savedFor(alice.id)).toHaveLength(1);
    expect(await savedFor(bob.id)).toEqual([]);
  });
});

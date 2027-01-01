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
import {
  customers,
  questions,
  recordings,
  requests,
  sessions,
  users,
} from './../src/db/schema.js';
import { LinkCodesService } from './../src/requests/link-codes.service.js';
import { RequestsRepository } from './../src/requests/requests.repository.js';

describe('Requests (e2e)', () => {
  let app: INestApplication<App>;
  let db: NodePgDatabase;
  let alice: { id: string; cookie: string; customerId: string };
  let bob: { id: string; cookie: string; customerId: string };

  const question = 'Please show me the button';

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
    const [customer] = await db
      .insert(customers)
      .values({ userId: user.id, name: `Customer of ${name}` })
      .returning();
    const issued = await app.get(SessionService).create(user.id);
    return {
      id: user.id,
      cookie: issued.cookie.split(';')[0],
      customerId: customer.id,
    };
  };

  const createRequest = (cookie: string, body: object) =>
    request(app.getHttpServer())
      .post('/requests')
      .set('Cookie', cookie)
      .send(body);

  const listRequests = (cookie: string) =>
    request(app.getHttpServer()).get('/requests').set('Cookie', cookie);

  const savedFor = (customerId: string) =>
    db.select().from(requests).where(eq(requests.customerId, customerId));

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
    const userIds = [alice.id, bob.id];
    const requestIds = [
      ...(await savedFor(alice.customerId)),
      ...(await savedFor(bob.customerId)),
    ].map(({ id }) => id);
    const savedQuestions = await db
      .select()
      .from(questions)
      .where(inArray(questions.requestId, requestIds));
    const questionIds = savedQuestions.map(({ id }) => id);
    await db
      .delete(recordings)
      .where(inArray(recordings.questionId, questionIds));
    await db.delete(questions).where(inArray(questions.id, questionIds));
    await db.delete(requests).where(inArray(requests.id, requestIds));
    await db.delete(customers).where(inArray(customers.userId, userIds));
    await db.delete(sessions).where(inArray(sessions.userId, userIds));
    await db.delete(users).where(inArray(users.id, userIds));
    await app.close();
  });

  it('refuse a visitor who is not logged in', async () => {
    await request(app.getHttpServer())
      .post('/requests')
      .send({ customerId: alice.customerId, question })
      .expect(401);
    expect(await savedFor(alice.customerId)).toEqual([]);
  });

  it('save a request with its first question', async () => {
    const { body } = await createRequest(alice.cookie, {
      customerId: alice.customerId,
      question,
    }).expect(201);

    expect(body).toEqual({
      id: expect.any(String),
      customer: {
        id: alice.customerId,
        name: 'Customer of alice',
        company: null,
      },
      link: expect.stringMatching(
        new RegExp(`^${process.env.WEB_ORIGIN}/r/[\\w-]{43}$`),
      ),
      turnedOffAt: null,
      createdAt: expect.any(String),
      questions: [
        {
          id: expect.any(String),
          text: question,
          createdAt: expect.any(String),
          recordings: [],
        },
      ],
    });

    const [saved] = await savedFor(alice.customerId);
    expect(saved.id).toBe(body.id);
    const savedQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.requestId, body.id));
    expect(savedQuestions).toMatchObject([{ text: question }]);
  });

  it('save the link code only as a hash and encrypted', async () => {
    const { body } = await createRequest(alice.cookie, {
      customerId: alice.customerId,
      question,
    }).expect(201);
    const code = body.link.split('/r/')[1];
    const linkCodes = app.get(LinkCodesService);

    const [saved] = await savedFor(alice.customerId);
    expect(JSON.stringify(saved)).not.toContain(code);
    expect(saved.codeHash).toBe(linkCodes.hash(code));
    expect(linkCodes.decrypt(saved.codeEncrypted)).toBe(code);
  });

  it('give every request its own link', async () => {
    const body = { customerId: alice.customerId, question };
    const first = await createRequest(alice.cookie, body).expect(201);
    const second = await createRequest(alice.cookie, body).expect(201);
    expect(first.body.link).not.toBe(second.body.link);
  });

  it("refuse another user's customer", async () => {
    await createRequest(alice.cookie, {
      customerId: bob.customerId,
      question,
    }).expect(404);
    expect(await savedFor(bob.customerId)).toEqual([]);
  });

  it('refuse a customer that does not exist', async () => {
    await createRequest(alice.cookie, {
      customerId: randomUUID(),
      question,
    }).expect(404);
  });

  it.each([
    ['no question', { question: undefined }],
    ['a question of only spaces', { question: '   ' }],
    ['a question that is too long', { question: 'a'.repeat(301) }],
    ['a customer id that is not an id', { customerId: 'jack' }],
  ])('refuse %s', async (_, wrong) => {
    await createRequest(alice.cookie, {
      customerId: alice.customerId,
      question,
      ...wrong,
    }).expect(400);
    expect(await savedFor(alice.customerId)).toEqual([]);
  });

  describe('list', () => {
    it('refuse a visitor who is not logged in', () => {
      return request(app.getHttpServer()).get('/requests').expect(401);
    });

    it('is empty before the first request', () => {
      return listRequests(alice.cookie).expect(200).expect([]);
    });

    it('shows a request exactly as it was created, with the same link', async () => {
      const created = await createRequest(alice.cookie, {
        customerId: alice.customerId,
        question,
      }).expect(201);
      await listRequests(alice.cookie).expect(200).expect([created.body]);
    });

    it('shows the newest request first', async () => {
      for (const text of ['first', 'second']) {
        await createRequest(alice.cookie, {
          customerId: alice.customerId,
          question: text,
        }).expect(201);
      }
      const { body } = await listRequests(alice.cookie).expect(200);
      expect(
        body.map((item: { questions: { text: string }[] }) =>
          item.questions.map(({ text }) => text),
        ),
      ).toEqual([['second'], ['first']]);
    });

    it("never shows another user's requests", async () => {
      await createRequest(bob.cookie, {
        customerId: bob.customerId,
        question,
      }).expect(201);
      await listRequests(alice.cookie).expect(200).expect([]);
    });

    it('keeps each recording with its question, without unfinished ones', async () => {
      const { body: created } = await createRequest(alice.cookie, {
        customerId: alice.customerId,
        question,
      }).expect(201);
      const [second] = await db
        .insert(questions)
        .values({ requestId: created.id, text: 'Now the purchase' })
        .returning();
      const firstId = created.questions[0].id;
      const at = (minute: number) => new Date(Date.UTC(2027, 0, 1, 12, minute));
      await db.insert(recordings).values([
        { questionId: second.id, fileKey: 'c', length: 30, uploadedAt: at(3) },
        { questionId: firstId, fileKey: 'b', length: 20, uploadedAt: at(2) },
        { questionId: firstId, fileKey: 'a', length: 10, uploadedAt: at(1) },
        { questionId: firstId, fileKey: 'unfinished' },
      ]);

      const { body } = await listRequests(alice.cookie).expect(200);
      const recording = (length: number, minute: number) => ({
        id: expect.any(String),
        length,
        uploadedAt: at(minute).toISOString(),
        watchedAt: null,
      });
      expect(body).toHaveLength(1);
      expect(body[0].questions).toMatchObject([
        { text: question, recordings: [recording(10, 1), recording(20, 2)] },
        { text: 'Now the purchase', recordings: [recording(30, 3)] },
      ]);
    });
  });

  describe('turn off and on', () => {
    let requestId: string;

    const update = (cookie: string, id: string, body: object) =>
      request(app.getHttpServer())
        .patch(`/requests/${id}`)
        .set('Cookie', cookie)
        .send(body);

    const turnedOffAt = async () =>
      (await savedFor(alice.customerId))[0].turnedOffAt;

    beforeEach(async () => {
      const { body } = await createRequest(alice.cookie, {
        customerId: alice.customerId,
        question,
      }).expect(201);
      requestId = body.id;
    });

    it('turns a request off and on again', async () => {
      const off = await update(alice.cookie, requestId, {
        active: false,
      }).expect(200);
      expect(off.body).toEqual({
        id: requestId,
        turnedOffAt: expect.any(String),
      });
      expect(await turnedOffAt()).toBeInstanceOf(Date);

      await update(alice.cookie, requestId, { active: true })
        .expect(200)
        .expect({ id: requestId, turnedOffAt: null });
      expect(await turnedOffAt()).toBeNull();
    });

    it('changes only the chosen request', async () => {
      const { body: other } = await createRequest(alice.cookie, {
        customerId: alice.customerId,
        question,
      }).expect(201);
      await update(alice.cookie, requestId, { active: false }).expect(200);

      const saved = await savedFor(alice.customerId);
      const stillOn = saved.filter((item) => item.turnedOffAt === null);
      expect(stillOn.map(({ id }) => id)).toEqual([other.id]);
    });

    it('refuses a visitor who is not logged in', async () => {
      await request(app.getHttpServer())
        .patch(`/requests/${requestId}`)
        .send({ active: false })
        .expect(401);
      expect(await turnedOffAt()).toBeNull();
    });

    it('refuses another user, who cannot turn it off or on', async () => {
      await update(bob.cookie, requestId, { active: false }).expect(404);
      expect(await turnedOffAt()).toBeNull();

      await update(alice.cookie, requestId, { active: false }).expect(200);
      await update(bob.cookie, requestId, { active: true }).expect(404);
      expect(await turnedOffAt()).toBeInstanceOf(Date);
    });

    it('refuses a request that does not exist', () => {
      return update(alice.cookie, randomUUID(), { active: false }).expect(404);
    });

    it('refuses a wrong id or body', async () => {
      await update(alice.cookie, 'jack', { active: false }).expect(400);
      await update(alice.cookie, requestId, {}).expect(400);
      await update(alice.cookie, requestId, { active: 'no' }).expect(400);
      expect(await turnedOffAt()).toBeNull();
    });
  });

  it('save no request when its question cannot be saved', async () => {
    const saving = app.get(RequestsRepository).create({
      customerId: alice.customerId,
      codeHash: randomUUID(),
      codeEncrypted: 'test',
      question: null as unknown as string,
    });
    // 23502: PostgreSQL's code for an empty required column
    await expect(saving).rejects.toMatchObject({ cause: { code: '23502' } });
    expect(await savedFor(alice.customerId)).toEqual([]);
  });
});

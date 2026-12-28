import { randomUUID } from 'node:crypto';
import {
  AuthenticationStorage,
  type OidcProfile,
  SessionService,
} from '@nestjs/authentication';
import { authenticationStoreContract } from '@nestjs/authentication/testing';
import { INestApplication } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { AccountResolver } from './../src/auth/account.resolver.js';
import { OidcLoginsRepository } from './../src/auth/oidc-logins.repository.js';
import { SessionsRepository } from './../src/auth/sessions.repository.js';
import { oidcLogins, sessions, type User, users } from './../src/db/schema.js';

describe('Login (e2e)', () => {
  let app: INestApplication<App>;
  let db: NodePgDatabase;
  let user: User;
  let cookie: string;

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    db = app.get<NodePgDatabase>(getDrizzleToken());
    [user] = await db
      .insert(users)
      .values({
        provider: 'google',
        providerId: `test-${randomUUID()}`,
        email: 'test@example.com',
        name: 'Test User',
      })
      .returning();
    const issued = await app.get(SessionService).create(user.id);
    cookie = issued.cookie.split(';')[0];
  });

  afterEach(async () => {
    await db.delete(sessions).where(eq(sessions.userId, user.id));
    await db.delete(users).where(eq(users.id, user.id));
    await app.close();
  });

  const getMe = (value: string) =>
    request(app.getHttpServer()).get('/me').set('Cookie', value);

  describe('private routes', () => {
    it('refuse a visitor without a cookie', () => {
      return request(app.getHttpServer()).get('/me').expect(401);
    });

    it('refuse a made-up session id', () => {
      const name = cookie.split('=')[0];
      return getMe(`${name}=${'A'.repeat(43)}`).expect(401);
    });

    it('return the user of a real session', () => {
      return getMe(cookie)
        .expect(200)
        .expect({ id: user.id, email: user.email, name: user.name });
    });

    it('refuse the session of a deleted user', async () => {
      await db.delete(users).where(eq(users.id, user.id));
      await getMe(cookie).expect(401);
    });

    it('refuse a session after 7 days without a visit', async () => {
      const eightDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000);
      await db
        .update(sessions)
        .set({ lastActiveAt: eightDaysAgo })
        .where(eq(sessions.userId, user.id));
      await getMe(cookie).expect(401);
    });

    it('refuse a session past its end date', async () => {
      await db
        .update(sessions)
        .set({ expiresAt: new Date(Date.now() - 1000) })
        .where(eq(sessions.userId, user.id));
      await getMe(cookie).expect(401);
    });
  });

  describe('logout', () => {
    it('ends the session', async () => {
      await request(app.getHttpServer())
        .post('/auth/logout')
        .set('Cookie', cookie)
        .expect(204);
      await getMe(cookie).expect(401);
    });

    it('works from the web app', async () => {
      await request(app.getHttpServer())
        .post('/auth/logout')
        .set('Cookie', cookie)
        .set('Origin', process.env.WEB_ORIGIN!)
        .set('Sec-Fetch-Site', 'same-site')
        .expect(204);
      await getMe(cookie).expect(401);
    });

    it('ignores a request from another website', async () => {
      await request(app.getHttpServer())
        .post('/auth/logout')
        .set('Cookie', cookie)
        .set('Origin', 'https://evil.example')
        .set('Sec-Fetch-Site', 'cross-site');
      await getMe(cookie).expect(200);
    });
  });

  describe('choosing the user', () => {
    const profile = (overrides: Partial<OidcProfile> = {}): OidcProfile => ({
      provider: user.provider,
      subject: user.providerId,
      email: 'new@example.com',
      emailVerified: true,
      name: 'New Name',
      claims: {},
      ...overrides,
    });
    const resolve = (value: OidcProfile) =>
      app.get(AccountResolver).resolveUser(value, { accessToken: '' }, {});

    it('finds a returning user and updates their details', async () => {
      expect(await resolve(profile())).toMatchObject({
        id: user.id,
        email: 'new@example.com',
        name: 'New Name',
      });
    });

    it('creates a separate user for the same id at another provider', async () => {
      const created = await resolve(profile({ provider: 'other' }));
      await db.delete(users).where(eq(users.id, created!.id));
      expect(created!.id).not.toBe(user.id);
    });

    it('refuses an email the provider has not verified', async () => {
      expect(await resolve(profile({ emailVerified: false }))).toBeNull();
    });
  });

  it('refuses to finish a login that another browser started', async () => {
    const state = randomUUID();
    await db.insert(oidcLogins).values({
      state,
      provider: 'google',
      codeVerifier: 'test',
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
    });

    const response = await request(app.getHttpServer())
      .get(`/auth/google/callback?code=test&state=${state}`)
      .expect(302)
      .expect('Location', `${process.env.WEB_ORIGIN}/?login=failed`);
    await db.delete(oidcLogins).where(eq(oidcLogins.state, state));

    expect(response.headers['set-cookie'] ?? []).not.toContainEqual(
      expect.stringContaining('sid='),
    );
  });

  it('returns to the login page when the user cancels at Google', () => {
    return request(app.getHttpServer())
      .get('/auth/google/callback?error=access_denied&state=test')
      .expect(302)
      .expect('Location', `${process.env.WEB_ORIGIN}/?login=failed`);
  });

  // The library's own tests for the two repositories.
  describe('storage', () => {
    const cases = authenticationStoreContract(
      () => ({
        sessions: new SessionsRepository(db, new AuthenticationStorage()),
        oidcStates: new OidcLoginsRepository(db, new AuthenticationStorage()),
      }),
      { contracts: ['sessions', 'oidcStates'], concurrent: true },
    );
    for (const testCase of cases) {
      it(testCase.name, () => testCase.run());
    }
  });
});

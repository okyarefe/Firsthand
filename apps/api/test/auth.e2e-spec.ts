import { randomUUID } from 'node:crypto';
import { TokenService } from '@nestjs/authentication';
import { INestApplication } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { type User, users } from './../src/db/schema.js';

describe('Private routes (e2e)', () => {
  let app: INestApplication<App>;
  let db: NodePgDatabase;
  let user: User;
  let jwt: string;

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
        googleId: `test-${randomUUID()}`,
        email: 'test@example.com',
        name: 'Test User',
      })
      .returning();
    jwt = (await app.get(TokenService).issue(user.id)).accessToken;
  });

  it('refuses a visitor without a JWT', () => {
    return request(app.getHttpServer()).get('/me').expect(401);
  });

  it('refuses a JWT with a wrong signature', () => {
    const [header, claims] = jwt.split('.');
    const forged = `${header}.${claims}.${'A'.repeat(43)}`;

    return request(app.getHttpServer())
      .get('/me')
      .set('Authorization', `Bearer ${forged}`)
      .expect(401);
  });

  it('returns the user of a valid JWT', () => {
    return request(app.getHttpServer())
      .get('/me')
      .set('Authorization', `Bearer ${jwt}`)
      .expect(200)
      .expect({ id: user.id, email: user.email, name: user.name });
  });

  it('refuses the JWT of a deleted user', async () => {
    await db.delete(users).where(eq(users.id, user.id));

    await request(app.getHttpServer())
      .get('/me')
      .set('Authorization', `Bearer ${jwt}`)
      .expect(401);
  });

  afterEach(async () => {
    await db.delete(users).where(eq(users.id, user.id));
    await app.close();
  });
});

import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';

const date = (name: string) => timestamp(name, { withTimezone: true });

export const users = pgTable(
  'users',
  {
    id: uuid().primaryKey().defaultRandom(),
    provider: text().notNull(),
    providerId: text('provider_id').notNull(),
    email: text().notNull(),
    name: text().notNull(),
    createdAt: date('created_at').notNull().defaultNow(),
  },
  (table) => [unique().on(table.provider, table.providerId)],
);

// One row per logged-in browser. The id is the hash of the value in the cookie.
export const sessions = pgTable(
  'sessions',
  {
    id: text().primaryKey(),
    userId: text('user_id').notNull(),
    createdAt: date('created_at').notNull(),
    expiresAt: date('expires_at').notNull(),
    lastActiveAt: date('last_active_at').notNull(),
    mfa: text({ enum: ['pending', 'verified'] }),
    metadata: jsonb().$type<Record<string, unknown>>(),
  },
  (table) => [index().on(table.userId), index().on(table.expiresAt)],
);

// One row while someone is on the provider's login page.
export const oidcLogins = pgTable(
  'oidc_logins',
  {
    state: text().primaryKey(),
    provider: text().notNull(),
    codeVerifier: text('code_verifier').notNull(),
    nonce: text(),
    redirectTo: text('redirect_to'),
    linkUserId: text('link_user_id'),
    linkSessionId: text('link_session_id'),
    createdAt: date('created_at').notNull(),
    expiresAt: date('expires_at').notNull(),
  },
  (table) => [index().on(table.expiresAt)],
);

export const customers = pgTable(
  'customers',
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    name: text().notNull(),
    company: text(),
    email: text(),
    createdAt: date('created_at').notNull().defaultNow(),
  },
  (table) => [index().on(table.userId)],
);

// Each request has its own link. The code is the secret part of that link.
export const requests = pgTable(
  'requests',
  {
    id: uuid().primaryKey().defaultRandom(),
    customerId: uuid('customer_id')
      .notNull()
      .references(() => customers.id),
    codeHash: text('code_hash').notNull().unique(),
    codeEncrypted: text('code_encrypted').notNull(),
    turnedOffAt: date('turned_off_at'),
    createdAt: date('created_at').notNull().defaultNow(),
  },
  (table) => [index().on(table.customerId)],
);

export const questions = pgTable(
  'questions',
  {
    id: uuid().primaryKey().defaultRandom(),
    requestId: uuid('request_id')
      .notNull()
      .references(() => requests.id),
    text: text().notNull(),
    createdAt: date('created_at').notNull().defaultNow(),
  },
  (table) => [index().on(table.requestId)],
);

// The row is created before the upload starts, so length and uploadedAt are
// empty until the video has arrived.
export const recordings = pgTable(
  'recordings',
  {
    id: uuid().primaryKey().defaultRandom(),
    questionId: uuid('question_id')
      .notNull()
      .references(() => questions.id),
    fileKey: text('file_key').notNull(),
    length: integer(), // in seconds
    uploadedAt: date('uploaded_at'),
    watchedAt: date('watched_at'),
    createdAt: date('created_at').notNull().defaultNow(),
  },
  (table) => [index().on(table.questionId)],
);

export type User = typeof users.$inferSelect;

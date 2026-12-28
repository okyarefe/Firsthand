import {
  index,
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

export type User = typeof users.$inferSelect;

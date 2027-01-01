import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // The files share one database, so they run one after another.
    fileParallelism: false,
    env: {
      API_URL: 'http://localhost:3000',
      WEB_ORIGIN: 'http://localhost:5173',
      GOOGLE_CLIENT_ID: 'test.apps.googleusercontent.com',
      GOOGLE_CLIENT_SECRET: 'test-only-secret',
      LINK_CODE_KEY: '0'.repeat(64),
    },
  },
});

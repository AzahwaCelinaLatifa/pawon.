import { defineConfig, devices } from '@playwright/test';

const port = process.env.PAWON_TEST_PORT || '4173';
const baseURL = 'http://127.0.0.1:' + port;
const accountFixture = process.env.PAWON_AUTH_FIXTURE === '1';
const cloudFixture = accountFixture && process.env.PAWON_CLOUD_FIXTURE === '1';

export default defineConfig({
  testDir: './e2e',
  ...(accountFixture ? { testMatch: '**/account.fixture.spec.js' } : { testIgnore: '**/account.fixture.spec.js' }),
  use: { ...devices['Desktop Chrome'], channel: process.env.CI==='true' ? 'chromium' : 'msedge', baseURL },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port ' + port + ' --strictPort',
    url: baseURL,
    reuseExistingServer: false,
    env: {
      PAWON_TEST_PORT: String(port),
      VITE_SUPABASE_URL: accountFixture ? 'http://127.0.0.1:4199' : '',
      VITE_SUPABASE_PUBLISHABLE_KEY: accountFixture ? 'sb_publishable_local_fixture' : '',
      VITE_SUPABASE_STORAGE: String(cloudFixture),
      VITE_SUPABASE_REALTIME: String(cloudFixture),
      VITE_API_URL: '/api',
      VITE_TURNSTILE_SITE_KEY: process.env.PAWON_CAPTCHA_FIXTURE === '1' && accountFixture ? 'local-synthetic' : '',
    },
  },
});

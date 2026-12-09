import { defineConfig } from '@playwright/test';

const live = process.env.E2E_BASE_URL;
const port = 8787;
// Review edition (D-051): its own build (dist-unlocked) and its own server or live URL.
const unlockedLive = process.env.E2E_UNLOCKED_URL;
const unlockedPort = 8788;
const runUnlocked = !!unlockedLive || !live;

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  // D-124: against the live Workers every lazy screen is a few network round trips away, and under a
  // full parallel run (each fresh browser also fills its service-worker cache) a screen can take more
  // than 5 s to appear. Live runs wait up to 15 s for an assertion; the assertions themselves are the
  // same, and local runs keep the 5 s default.
  expect: { timeout: live ? 15_000 : 5_000 },
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 3,
  reporter: [['list']],
  use: {
    baseURL: live ?? `http://localhost:${port}`,
    trace: 'off',
    serviceWorkers: 'allow',
  },
  testIgnore: /unlocked\.spec\.ts/,
  webServer: [
    ...(live ? [] : [{ command: `npx tsx scripts/serve-dist.ts ${port}`, port, reuseExistingServer: true, timeout: 60_000 }]),
    ...(unlockedLive || live
      ? []
      : [{ command: `npx tsx scripts/serve-dist.ts ${unlockedPort}`, env: { HT_DIST: 'dist-unlocked' }, port: unlockedPort, reuseExistingServer: true, timeout: 60_000 }]),
  ],
  projects: [
    // Clean-up check: the setup starts a ledger of sign-up addresses; the teardown runs after every
    // other project and fails if the API still has an account for any of them.
    { name: 'run-setup', testMatch: /run\.setup\.ts/, teardown: 'no-leftovers' },
    { name: 'no-leftovers', testMatch: /no-leftovers\.teardown\.ts/ },
    { name: 'phone', dependencies: ['run-setup'], use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: 'tablet', dependencies: ['run-setup'], use: { viewport: { width: 820, height: 1180 }, hasTouch: true }, grep: /@layout/ },
    { name: 'desktop', dependencies: ['run-setup'], use: { viewport: { width: 1440, height: 900 } }, grep: /@layout|@desktop/ },
    ...(runUnlocked
      ? [{ name: 'unlocked', testMatch: /unlocked\.spec\.ts/, testIgnore: [], use: { baseURL: unlockedLive ?? `http://localhost:${unlockedPort}`, viewport: { width: 1280, height: 900 } } }]
      : []),
    { name: 'projector', dependencies: ['run-setup'], use: { viewport: { width: 1920, height: 1080 } }, grep: /@layout|@projector/ },
  ],
});

import { defineConfig } from '@playwright/test';

const port = 4320;
const ci = !!process.env.CI;
// Uses the browser already on the computer, so nothing extra is downloaded. GitHub also tries Firefox.
const channel = ci ? 'chrome' : 'msedge';

export default defineConfig({
  testDir: 'apps/web/test',
  testMatch: '*.browser.ts',
  fullyParallel: true,
  forbidOnly: ci,
  use: { baseURL: `http://127.0.0.1:${port}` },
  projects: [
    { name: 'phone', use: { channel, viewport: { width: 360, height: 740 } } },
    { name: 'computer', use: { channel, viewport: { width: 1280, height: 800 } } },
    ...(ci ? [{ name: 'firefox', use: { browserName: 'firefox' as const } }] : []),
  ],
  webServer: {
    command: 'node apps/server/src/main.ts',
    url: `http://127.0.0.1:${port}/api/v1/health`,
    env: { PORT: String(port), DATA_DIR: 'memory' },
  },
});

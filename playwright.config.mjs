import { defineConfig, devices } from '@playwright/test';

// The site is plain files, so the only thing to start is a static file server.
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  // Baseline pictures live in docs/baseline/ because CLAUDE.md points every
  // future session at that one folder for what the map must look like.
  snapshotPathTemplate: 'docs/baseline/{arg}{ext}',
  use: {
    baseURL: 'http://localhost:4321',
    trace: 'retain-on-failure'
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node tools/serve.mjs',
    url: 'http://localhost:4321/',
    reuseExistingServer: true,
    timeout: 30000
  }
});

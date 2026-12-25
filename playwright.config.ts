import { defineConfig } from '@playwright/test'
import { resolve } from 'node:path'
const baseURL = 'http://127.0.0.1:15175'
process.env.LD_LIBRARY_PATH = [resolve('.local/usr/lib/x86_64-linux-gnu'), process.env.LD_LIBRARY_PATH]
  .filter(Boolean)
  .join(':')
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 2,
  fullyParallel: true,
  timeout: 60000,
  expect: { timeout: 9000 },
  reporter: [['list']],
  outputDir: 'test-results',
  use: {
    baseURL,
    headless: true,
    viewport: { width: 1440, height: 900 },
    timezoneId: 'Asia/Shanghai',
    locale: 'zh-CN',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 12000,
  },
  webServer: {
    command: 'npx vite --mode production --host 127.0.0.1 --port 15175 --strictPort',
    env: { VITE_API_BASE_URL: 'http://127.0.0.1:19741/api/v1' },
    url: baseURL,
    reuseExistingServer: false,
    timeout: 50000,
  },
})

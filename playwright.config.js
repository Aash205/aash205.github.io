import { defineConfig } from '@playwright/test';

// Tests the static files that GitHub Pages serves (index.html, main.js, style.css, img).
const port = process.env.PORT ?? '4173';
const url = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: Number(process.env.WORKERS ?? 4),
  timeout: 45_000,
  reporter: 'list',
  use: { baseURL: url, channel: process.env.PW_CHANNEL ?? 'chrome' },
  webServer: { command: 'node tests/server.js', url, env: { PORT: port }, reuseExistingServer: false },
});

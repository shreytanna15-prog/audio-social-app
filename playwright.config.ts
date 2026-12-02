import { defineConfig, devices } from 'playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://localhost:19006',
  },
  webServer: {
    command: 'npx expo start --web --port 19006 --host localhost',
    url: 'http://localhost:19006',
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      EXPO_PUBLIC_SKIP_AUTH: 'true',
      EXPO_PUBLIC_API_URL: 'http://localhost:3015',
    },
  },
});

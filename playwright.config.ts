import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  reporter: 'html', // Generates the HTML report folder automatically
  use: {
    baseURL: 'https://guardio.app.getnotch.dev',
  },
  projects: [
    { 
      name: 'setup', 
      testMatch: /.*\.setup\.ts/,
      use: {
        launchOptions: {
          args: [
            '--disable-blink-features=AutomationControlled',
            '--no-sandbox',
            '--disable-setuid-sandbox'
          ]
        }
      }
    },
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
    },
  ],
});
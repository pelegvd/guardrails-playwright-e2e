import { test as setup } from '@playwright/test';

const authFile = 'playwright/.auth/user.json';

setup('authenticate via Google', async ({ page }) => {
  await page.goto('https://guardio.app.getnotch.dev/login');
  await page.click('text=Sign in with Google');
  console.log('Please log in with Google in the opened browser...');
  await page.pause();
  await page.context().storageState({ path: authFile });
});
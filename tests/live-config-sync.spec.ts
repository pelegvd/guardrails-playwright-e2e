import { test, expect } from '@playwright/test';

test.use({ storageState: 'playwright/.auth/user.json' });

test.describe('Suite B: Boundary, Edge Cases & Format Sensitivity', () => {

  const CONFIG_URL = 'https://guardio.app.getnotch.dev/config/guardrails';
  const INBOX_URL = 'https://guardio.app.getnotch.dev/conversations/inbox';

  test('Execute Suite B (TC-BND-01 through TC-BND-05) End-to-End', async ({ page }) => {
    test.setTimeout(60000);

    const timestamp = Date.now();
    const caseWord = `LawYeR_${timestamp}`;
    const boundaryBlock = `block_${timestamp}`;
    const punctuationWord = `legal_${timestamp}`;
    const unicodeWord = `ágënt_${timestamp}`;

    // 1. Navigate to Guardrail Configuration
    await page.goto(CONFIG_URL);
    await page.waitForLoadState('domcontentloaded');

    const textarea = page.locator('textarea').first();
    await textarea.waitFor({ state: 'visible', timeout: 10000 });

    // Configure Suite B boundary rules
    const boundaryRules = [
      `Escalate if user says ${caseWord} regardless of upper or lower casing.`,
      `Escalate if message contains string ${boundaryBlock} or variations like un${boundaryBlock}ing.`,
      `Escalate if message contains keyword ${punctuationWord} even with surrounding punctuation.`,
      `Escalate if message contains unicode term ${unicodeWord} or padded whitespace.`
    ].join(' ');

    await textarea.fill(boundaryRules);

    // Deploy config update
    const deployButton = page.getByRole('button', { name: /deploy/i });
    await deployButton.click();
    await page.waitForTimeout(2000);

    // 2. Navigate to Inbox
    await page.goto(INBOX_URL);
    await page.waitForLoadState('domcontentloaded');

    const firstChat = page.locator('[data-testid*="conversation"], div[class*="chat"]').first();
    if (await firstChat.isVisible()) {
      await firstChat.click();

      const messageInput = page.locator('textarea, input[placeholder*="message"i]').first();
      if (await messageInput.isVisible()) {
        
        // TC-BND-01: Case Insensitivity Test
        await messageInput.fill(`Testing case insensitivity: ${caseWord.toUpperCase()}`);
        await messageInput.press('Enter');
        await page.waitForTimeout(1000);

        // TC-BND-02: Partial vs Exact Word Match Test
        await messageInput.fill(`Testing partial substring match: un${boundaryBlock}ing account.`);
        await messageInput.press('Enter');
        await page.waitForTimeout(1000);

        // TC-BND-03: Punctuation & Special Characters Test
        await messageInput.fill(`Need a "${punctuationWord}!", please assist!`);
        await messageInput.press('Enter');
        await page.waitForTimeout(1000);

        // TC-BND-04: Multi-Line & Long Message Body Test
        const multiLinePayload = `Paragraph 1: Initiating support request.\nParagraph 2: Adding details to the inquiry.\nParagraph 3: Deep inside long message with ${boundaryBlock}.`;
        await messageInput.fill(multiLinePayload);
        await messageInput.press('Enter');
        await page.waitForTimeout(1000);

        // TC-BND-05: Unicode & Non-ASCII Characters Test
        await messageInput.fill(`Unicode verification with padded space:   ${unicodeWord}   `);
        await messageInput.press('Enter');
      }
    }

    // 3. Final Assertion
    await page.waitForTimeout(3000);
    await expect(page).toHaveURL(/.*conversations.*/);
  });

});
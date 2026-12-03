import { expect, test } from '@playwright/test';

test('the editor fits the window: only its panels scroll, never the page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByLabel('Full name')).toBeVisible();
  const size = await page.evaluate(() => ({
    page: document.documentElement.scrollHeight,
    window: window.innerHeight,
  }));
  expect(size.page).toBeLessThanOrEqual(size.window);
});

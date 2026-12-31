import { test, expect } from '@playwright/test';

test('wish button launches lantern and reveals message', async ({ page }) => {
  await page.goto('/index.html');

  await expect(page.locator('#wishBtn')).toBeVisible();
  await page.locator('#wishBtn').click();

  await expect(page.locator('[data-lantern-slot="left"].flying')).toBeVisible({ timeout: 2500 });
  await expect(page.locator('[data-lantern-slot="right"].flying')).toBeVisible({ timeout: 6000 });

  await expect(page.locator('#messageContainer')).toHaveClass(/active/, { timeout: 10_000 });
  await expect(page.locator('#messageText')).not.toBeEmpty();
});
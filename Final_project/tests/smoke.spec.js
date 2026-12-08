const { test, expect } = require('@playwright/test');

test('Procurement Overview loads in the installed Chrome browser', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Procurement Overview');
  await expect(page.getByRole('heading', { name: 'Overview', level: 1 })).toBeVisible();
});

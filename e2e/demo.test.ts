import { expect, test } from '@playwright/test';

test('home page redirects to login', async ({ page }) => {
	await page.goto('/');
	await expect(page).toHaveURL(/.*\/login/);
	await expect(page.locator('h3')).toContainText('Login');
});

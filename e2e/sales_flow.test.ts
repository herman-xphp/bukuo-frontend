import { test, expect } from '@playwright/test';

test('User can login and view dashboard', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	// 1. Login Page
	await page.goto('/login');
	await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();

	// 2. Fill Credentials (from Seeder)
	await page.getByLabel('Email').fill('owner@test.com');
	await page.getByLabel('Password').fill('Password123');
	await page.getByRole('button', { name: 'Sign In' }).click();

	// 3. Verify Redirect to Dashboard
	await expect(page).toHaveURL('/dashboard');
	await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

	// 4. Verify Charts Presence
	await expect(page.locator('canvas').first()).toBeVisible();
});

test('User can navigate to Sales Invoices', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	// Login First
	await page.goto('/login');
	await page.getByLabel('Email').fill('owner@test.com');
	await page.getByLabel('Password').fill('Password123');
	await page.getByRole('button', { name: 'Sign In' }).click();

	// Navigate
	const salesLink = page.getByRole('link', { name: 'Sales', exact: true });
	await salesLink.click({ force: true });
	
	const invoicesLink = page.getByRole('link', { name: 'Invoices' });
	await invoicesLink.click({ force: true });
	
	// Verify Listing
	await expect(page).toHaveURL('/sales/invoices');
	await expect(page.getByRole('heading', { name: 'Sales Invoices' })).toBeVisible();
	
	// Check for Seeded Data (should be present)
	// We expect at least one row in the table
	await expect(page.locator('tbody tr').first()).toBeVisible();
});

import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Page from './+page.svelte';
import * as navigation from '$app/navigation';

// Mock $app/navigation
vi.mock('$app/navigation', () => ({
	goto: vi.fn()
}));

describe('/+page.svelte', () => {
	it('should redirect to /login if no token', async () => {
		render(Page);
		// Wait for onMount
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(navigation.goto).toHaveBeenCalledWith('/login');
	});
});

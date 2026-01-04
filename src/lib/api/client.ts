import { get } from 'svelte/store';
import { token } from '$lib/stores/auth';
import { browser } from '$app/environment';

const BASE_URL = 'http://localhost:8080/api';

export interface FetchOptions extends RequestInit {
	requiresAuth?: boolean;
	params?: Record<string, string>;
}

export async function client<T = unknown>(endpoint: string, options: FetchOptions = {}): Promise<T> {
	const { requiresAuth = true, params, ...fetchOptions } = options;
	
	let url = `${BASE_URL}${endpoint}`;
	if (params) {
		const searchParams = new URLSearchParams(params);
		url += `?${searchParams.toString()}`;
	}

	const headers = new Headers(fetchOptions.headers || {});

	if (!headers.has('Content-Type') && !(fetchOptions.body instanceof FormData)) {
		headers.set('Content-Type', 'application/json');
	}

	if (requiresAuth) {
		const $token = get(token);
		if ($token) {
			headers.set('Authorization', `Bearer ${$token}`);
		}
	}

	const response = await fetch(url, {
		...fetchOptions,
		headers
	});

	if (response.status === 401 && requiresAuth && browser) {
		// Only redirect if we are in the browser
		token.set(null);
		const { goto: navigate } = await import('$app/navigation');
		await navigate('/login');
		throw new Error('Unauthorized');
	}

	if (!response.ok) {
		const errorData = await response.json().catch(() => ({}));
		throw new Error(errorData.error || errorData.message || response.statusText);
	}

	if (response.status === 204) {
		return null as T;
	}

	return response.json();
}

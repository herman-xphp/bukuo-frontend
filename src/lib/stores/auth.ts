import { writable } from 'svelte/store';
import { browser } from '$app/environment';
import type { User } from '$lib/types';

const storedToken = browser ? localStorage.getItem('token') : null;
const storedUser = browser ? JSON.parse(localStorage.getItem('user') || 'null') : null;

export const token = writable<string | null>(storedToken);
export const user = writable<User | null>(storedUser);

if (browser) {
	token.subscribe((value) => {
		if (value) {
			localStorage.setItem('token', value);
		} else {
			localStorage.removeItem('token');
		}
	});

	user.subscribe((value) => {
		if (value) {
			localStorage.setItem('user', JSON.stringify(value));
		} else {
			localStorage.removeItem('user');
		}
	});
}

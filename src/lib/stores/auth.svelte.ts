
import { browser } from '$app/environment';
import type { User } from '$lib/types';

function createAuth() {
	let _token = $state<string | null>(browser ? localStorage.getItem('token') : null);
	let _user = $state<User | null>(browser ? JSON.parse(localStorage.getItem('user') || 'null') : null);

	return {
		get token() { return _token; },
		set token(value: string | null) {
			_token = value;
			if (browser) {
				if (value) localStorage.setItem('token', value);
				else localStorage.removeItem('token');
			}
		},
		get user() { return _user; },
		set user(value: User | null) {
			_user = value;
			if (browser) {
				if (value) localStorage.setItem('user', JSON.stringify(value));
				else localStorage.removeItem('user');
			}
		}
	};
}

export const authState = createAuth();

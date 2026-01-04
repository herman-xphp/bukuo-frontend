import { browser } from '$app/environment';
import type { User, Company } from '$lib/types';

function createAuth() {
	let _token = $state<string | null>(browser ? localStorage.getItem('token') : null);
	let _user = $state<User | null>(browser ? JSON.parse(localStorage.getItem('user') || 'null') : null);
	let _company = $state<Company | null>(browser ? JSON.parse(localStorage.getItem('company') || 'null') : null);
	let _adminToken = $state<string | null>(browser ? localStorage.getItem('admin_backup_token') : null);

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
		},
		get company() { return _company; },
		set company(value: Company | null) {
			_company = value;
			if (browser) {
				if (value) localStorage.setItem('company', JSON.stringify(value));
				else localStorage.removeItem('company');
			}
		},
		get adminToken() { return _adminToken; },
		set adminToken(value: string | null) {
			_adminToken = value;
			if (browser) {
				if (value) localStorage.setItem('admin_backup_token', value);
				else localStorage.removeItem('admin_backup_token');
			}
		},
		get isImpersonating() { return !!_adminToken; }
	};
}

export const authState = createAuth();

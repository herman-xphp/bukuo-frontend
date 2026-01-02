import { client } from './api';
import type { LoginCredentials, RegisterData, ApiResponse, User } from '$lib/types';

export interface AuthResponse {
	token: string;
	user: User;
}

export const authService = {
	login: async (credentials: LoginCredentials) => {
		return client<ApiResponse<AuthResponse>>('/auth/login', {
			method: 'POST',
			body: JSON.stringify(credentials),
			requiresAuth: false
		});
	},
	register: async (data: RegisterData) => {
		return client<ApiResponse<AuthResponse>>('/auth/register', {
			method: 'POST',
			body: JSON.stringify(data),
			requiresAuth: false
		});
	},
	me: async () => {
		return client<ApiResponse<User>>('/api/me');
	}
};

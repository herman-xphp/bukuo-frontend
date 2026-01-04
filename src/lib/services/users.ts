import { client } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import type { CreateUserData, User, ApiResponse, PaginatedResponse, UserRole } from '$lib/types';

export interface UpdateUserData {
	name?: string;
	role?: UserRole;
	is_active?: boolean;
	profile_picture?: string;
}

export const usersService = {
	list: async (params?: { page?: number; limit?: number; q?: string }) => {
		return client<ApiResponse<User[] | PaginatedResponse<User>>>(ENDPOINTS.USERS.LIST, {
			params: params as Record<string, string>
		});
	},
	get: (id: string) => client<ApiResponse<User>>(ENDPOINTS.USERS.GET(id)),
	create: (data: CreateUserData) => client<{ data: User }>(ENDPOINTS.USERS.CREATE, {
		method: 'POST',
		body: JSON.stringify(data)
	}),
	update: (id: string, data: UpdateUserData) => client<{ data: User }>(ENDPOINTS.USERS.UPDATE(id), {
		method: 'PUT',
		body: JSON.stringify(data)
	}),
	delete: (id: string) => client(ENDPOINTS.USERS.DELETE(id), {
		method: 'DELETE'
	}),
	resetPassword: (id: string) => client<{ message: string; default_password: string }>(ENDPOINTS.USERS.RESET_PASSWORD(id), {
		method: 'POST'
	}),
	setPin: (id: string, pin: string) => client<{ message: string }>(`/api/users/${id}/pin`, {
		method: 'PUT',
		body: JSON.stringify({ pin })
	})
};

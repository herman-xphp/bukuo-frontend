import { client } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import type { CreateUserData, User, ApiResponse, PaginatedResponse } from '$lib/types';

export const usersService = {
	list: async (params?: { page?: number; limit?: number; q?: string }) => {
		return client<ApiResponse<User[] | PaginatedResponse<User>>>(ENDPOINTS.USERS.LIST, {
			params: params as Record<string, string>
		});
	},
	create: (data: CreateUserData) => client<{ data: User }>(ENDPOINTS.USERS.CREATE, {
		method: 'POST',
		body: JSON.stringify(data)
	}),
	delete: (id: string) => client(ENDPOINTS.USERS.DELETE(id), {
		method: 'DELETE'
	})
};

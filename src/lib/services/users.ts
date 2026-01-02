import { client } from './api';
import type { CreateUserData, User, ApiResponse, PaginatedResponse } from '$lib/types';

export const usersService = {
	list: async (params?: { page?: number; limit?: number; q?: string }) => {
		const query = new URLSearchParams();
		if (params?.page) query.append('page', params.page.toString());
		if (params?.limit) query.append('limit', params.limit.toString());
		if (params?.q) query.append('q', params.q);
		return client<ApiResponse<User[] | PaginatedResponse<User>>>(`/api/users?${query.toString()}`);
	},
	create: (data: CreateUserData) => client<{ data: User }>('/api/users', {
		method: 'POST',
		body: JSON.stringify(data)
	}),
	delete: (id: string) => client(`/api/users/${id}`, {
		method: 'DELETE'
	})
};

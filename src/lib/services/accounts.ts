import { client } from './api';
import type { Account, ApiResponse, PaginatedResponse } from '$lib/types';

export const accountsService = {
	list: async (params?: { page?: number; limit?: number; q?: string }) => {
		const query = new URLSearchParams();
		if (params?.page) query.append('page', params.page.toString());
		if (params?.limit) query.append('limit', params.limit.toString());
		if (params?.q) query.append('q', params.q);
		return client<ApiResponse<Account[] | PaginatedResponse<Account>>>(`/api/accounts?${query.toString()}`);
	},
	create: async (data: Omit<Account, 'id'>) => {
		return client<ApiResponse<Account>>('/api/accounts', {
			method: 'POST',
			body: JSON.stringify(data)
		});
	},
	template: async () => {
		return client<ApiResponse<unknown>>('/api/opening-balance/template');
	}
};

import { client } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import type { Account, ApiResponse, PaginatedResponse } from '$lib/types';

export const accountsService = {
	list: async (params?: { page?: number; limit?: number; q?: string }) => {
		return client<ApiResponse<Account[] | PaginatedResponse<Account>>>(ENDPOINTS.ACCOUNTS.LIST, {
			params: params as Record<string, string>
		});
	},
	create: async (data: Omit<Account, 'id'>) => {
		return client<ApiResponse<Account>>(ENDPOINTS.ACCOUNTS.CREATE, {
			method: 'POST',
			body: JSON.stringify(data)
		});
	},
	template: async () => {
		// Note: This endpoint was not in the original ENDPOINTS list in my previous thought, 
		// but checking the file again, it was used in accounts.ts as /api/opening-balance/template.
		// I should check if I missed it in endpoints.ts or if it belongs elsewhere.
		// It was /api/opening-balance/template in test.http too (Line 155).
		// I will just use the string for now or add it to endpoints.
		return client<ApiResponse<unknown>>('/api/opening-balance/template');
	}
};

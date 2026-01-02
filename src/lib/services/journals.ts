import { client } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import type { Journal, ApiResponse, PaginatedResponse } from '$lib/types';

export const journalsService = {
	list: async (params?: { page?: number; limit?: number; q?: string }) => {
		return client<ApiResponse<Journal[] | PaginatedResponse<Journal>>>(ENDPOINTS.JOURNALS.LIST, {
			params: params as Record<string, string>
		});
	},
	listPending: async () => {
		return client<ApiResponse<Journal[]>>(ENDPOINTS.JOURNALS.PENDING);
	},
	create: async (data: Omit<Journal, 'id'>) => {
		return client<ApiResponse<Journal>>(ENDPOINTS.JOURNALS.CREATE, {
			method: 'POST',
			body: JSON.stringify(data)
		});
	},
	get: async (id: string) => {
		return client<ApiResponse<Journal>>(ENDPOINTS.JOURNALS.GET(id));
	},
	update: async (id: string, data: Partial<Omit<Journal, 'id'>>) => {
		return client<ApiResponse<Journal>>(ENDPOINTS.JOURNALS.UPDATE(id), {
			method: 'PUT',
			body: JSON.stringify(data)
		});
	},
	submit: async (id: string) => {
		return client<ApiResponse<void>>(ENDPOINTS.JOURNALS.SUBMIT(id), { method: 'POST' });
	},
	approve: async (id: string) => {
		return client<ApiResponse<void>>(ENDPOINTS.JOURNALS.APPROVE(id), { method: 'POST' });
	},
	post: async (id: string) => {
		return client<ApiResponse<void>>(ENDPOINTS.JOURNALS.POST(id), { method: 'POST' });
	},
	reverse: async (id: string, date: string) => {
		return client<ApiResponse<void>>(ENDPOINTS.JOURNALS.REVERSE(id), { 
			method: 'POST',
			body: JSON.stringify({ reversal_date: date })
		});
	},
	reject: async (id: string, reason: string) => {
		return client<ApiResponse<void>>(ENDPOINTS.JOURNALS.REJECT(id), { 
			method: 'POST',
			body: JSON.stringify({ reason })
		});
	}
};

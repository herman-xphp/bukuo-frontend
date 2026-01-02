import { client } from './api';
import type { Journal, ApiResponse, PaginatedResponse } from '$lib/types';

export const journalsService = {
	list: async (params?: { page?: number; limit?: number; q?: string }) => {
		const query = new URLSearchParams();
		if (params?.page) query.append('page', params.page.toString());
		if (params?.limit) query.append('limit', params.limit.toString());
		if (params?.q) query.append('q', params.q);
		return client<ApiResponse<Journal[] | PaginatedResponse<Journal>>>(`/api/journals?${query.toString()}`);
	},
	listPending: async () => {
		return client<ApiResponse<Journal[]>>('/api/journals/pending');
	},
	create: async (data: Omit<Journal, 'id'>) => {
		return client<ApiResponse<Journal>>('/api/journals', {
			method: 'POST',
			body: JSON.stringify(data)
		});
	},
	get: async (id: string) => {
		return client<ApiResponse<Journal>>(`/api/journals/${id}`);
	},
	update: async (id: string, data: Partial<Omit<Journal, 'id'>>) => {
		return client<ApiResponse<Journal>>(`/api/journals/${id}`, {
			method: 'PUT',
			body: JSON.stringify(data)
		});
	},
	submit: async (id: string) => {
		return client<ApiResponse<void>>(`/api/journals/${id}/submit-approval`, { method: 'POST' });
	},
	approve: async (id: string) => {
		return client<ApiResponse<void>>(`/api/journals/${id}/approve`, { method: 'POST' });
	},
	post: async (id: string) => {
		return client<ApiResponse<void>>(`/api/journals/${id}/post`, { method: 'POST' });
	},
	reverse: async (id: string, date: string) => {
		return client<ApiResponse<void>>(`/api/journals/${id}/reverse`, { 
			method: 'POST',
			body: JSON.stringify({ reversal_date: date })
		});
	},
	reject: async (id: string, reason: string) => {
		return client<ApiResponse<void>>(`/api/journals/${id}/reject`, { 
			method: 'POST',
			body: JSON.stringify({ reason })
		});
	}
};

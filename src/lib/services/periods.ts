import { client } from './api';
import type { Period, ClosingData, ApiResponse, PaginatedResponse, ClosingPreview } from '$lib/types';

export const periodsService = {
	list: async (params?: { page?: number; limit?: number; q?: string }) => {
		const query = new URLSearchParams();
		if (params?.page) query.append('page', params.page.toString());
		if (params?.limit) query.append('limit', params.limit.toString());
		if (params?.q) query.append('q', params.q);
		return client<ApiResponse<Period[] | PaginatedResponse<Period>>>(`/api/periods?${query.toString()}`);
	},
	create: async (data: Omit<Period, 'id'>) => {
		return client<{ data: Period }>('/api/periods', {
			method: 'POST',
			body: JSON.stringify(data)
		});
	},
	previewClosing: async (periodId: string) => {
		return client<ApiResponse<ClosingPreview>>(`/api/closing/preview/${periodId}`);
	},
	closePeriod: async (data: ClosingData) => {
		return client<unknown>('/api/closing/period', {
			method: 'POST',
			body: JSON.stringify(data)
		});
	},
	delete: async (id: string) => {
		return client<void>(`/api/periods/${id}`, {
			method: 'DELETE'
		});
	},
	update: async (id: string, data: Omit<Period, 'id'>) => {
		return client<{ data: Period }>(`/api/periods/${id}`, {
			method: 'PUT',
			body: JSON.stringify(data)
		});
	}
};

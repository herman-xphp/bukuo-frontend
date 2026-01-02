import { client } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import type { Period, ClosingData, ApiResponse, PaginatedResponse, ClosingPreview } from '$lib/types';

export const periodsService = {
	list: async (params?: { page?: number; limit?: number; q?: string }) => {
		return client<ApiResponse<Period[] | PaginatedResponse<Period>>>(ENDPOINTS.PERIODS.LIST, {
			params: params as Record<string, string>
		});
	},
	create: async (data: Omit<Period, 'id'>) => {
		return client<{ data: Period }>(ENDPOINTS.PERIODS.CREATE, {
			method: 'POST',
			body: JSON.stringify(data)
		});
	},
	previewClosing: async (periodId: string) => {
		return client<ApiResponse<ClosingPreview>>(ENDPOINTS.CLOSING.PREVIEW(periodId));
	},
	closePeriod: async (data: ClosingData) => {
		return client<unknown>(ENDPOINTS.CLOSING.PERIOD, {
			method: 'POST',
			body: JSON.stringify(data)
		});
	},
	delete: async (id: string) => {
		return client<void>(ENDPOINTS.PERIODS.DELETE(id), {
			method: 'DELETE'
		});
	},
	update: async (id: string, data: Omit<Period, 'id'>) => {
		return client<{ data: Period }>(ENDPOINTS.PERIODS.UPDATE(id), {
			method: 'PUT',
			body: JSON.stringify(data)
		});
	}
};

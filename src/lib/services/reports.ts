import { client } from './api';
import type { ApiResponse, DashboardStats } from '$lib/types';

export const reportsService = {
	trialBalance: async (periodId: string) => {
		return client<ApiResponse<unknown>>('/api/reports/trial-balance', {
			params: { period_id: periodId }
		});
	},
	incomeStatement: async (startDate: string, endDate: string) => {
		return client<ApiResponse<unknown>>('/api/reports/income-statement', {
			params: { start_date: startDate, end_date: endDate }
		});
	},
	balanceSheet: async (asOfDate: string) => {
		return client<ApiResponse<unknown>>('/api/reports/balance-sheet', {
			params: { as_of_date: asOfDate }
		});
	},
	dashboard: async () => {
		return client<ApiResponse<DashboardStats>>('/api/reports/dashboard');
	}
};

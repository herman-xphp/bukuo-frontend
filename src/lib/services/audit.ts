import { client } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import type { ApiResponse } from '$lib/types';

export interface AuditLog {
	id: string;
	company_id: string;
	user_id?: string;
	user_email: string;
	action: 'CREATE' | 'UPDATE' | 'DELETE' | 'POST' | 'REVERSE' | 'LOGIN' | 'LOGOUT' | 'FAILED_LOGIN';
	entity_type: string;
	entity_id?: string;
	description: string;
	old_value?: string;
	new_value?: string;
	ip_address: string;
	user_agent: string;
	created_at: string;
}

export interface AuditSummary {
	total_logs: number;
	logs_by_action: Record<string, number>;
	logs_by_entity: Record<string, number>;
	recent_users: string[];
}

export const auditService = {
	list: async (page = 1, pageSize = 20) => {
		return client<ApiResponse<{ data: AuditLog[] }>>(ENDPOINTS.AUDIT.LIST, {
			params: { page: page.toString(), page_size: pageSize.toString() }
		});
	},
	getByDateRange: async (startDate: string, endDate: string) => {
		return client<ApiResponse<AuditLog[]>>(ENDPOINTS.AUDIT.RANGE, {
			params: { start: startDate, end: endDate }
		});
	},
	getSummary: async () => {
		return client<ApiResponse<AuditSummary>>(ENDPOINTS.AUDIT.SUMMARY);
	}
};

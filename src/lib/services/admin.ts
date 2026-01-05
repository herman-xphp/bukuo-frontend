import { client } from '$lib/api/client';
import type { Company, User, AuditLog } from '$lib/types';

export interface PlatformStats {
    total_companies: number;
    total_trialing: number;
    total_subscription: number;
    total_active_users: number;
    total_suspended: number;
}

export interface GrowthDataPoint {
    date: string;
    count: number;
}

export interface GrowthData {
    companies: GrowthDataPoint[];
    users: GrowthDataPoint[];
    plans: Record<string, number>;
}

export interface PaginatedUsers {
    items: User[];
    total: number;
}

export interface PaginatedLogs {
    items: AuditLog[];
    total: number;
}

export interface CompanyDetails {
    company: Company;
    user_count: number;
    users: User[];
}

export interface SystemHealth {
    status: string;
    go_version: string;
    num_goroutines: number;
    num_cpu: number;
    memory_alloc_bytes: number;
    timestamp: string;
}

export interface SecurityAlert {
    id: string;
    action: string;
    description: string;
    ip_address: string;
    created_at: string;
    user_email?: string;
    user_agent?: string;
}

export interface SecurityData {
    locked_accounts: User[];
    recent_alerts: SecurityAlert[];
}

export interface FinancialMetrics {
    mrr: number;
    arr: number;
    active_paid_subscriptions: number;
    arpu: number;
}

export interface CompanyRisk {
    id: string;
    name: string;
    plan: string;
    last_login: string | null;
    reason: string;
}

export interface ChurnMetrics {
    at_risk_count: number;
    at_risk_list: CompanyRisk[];
}

export const adminService = {
    // Stats
    getStats: async (): Promise<PlatformStats> => {
        return client<PlatformStats>('/api/admin/stats');
    },

    // Growth Data for Charts
    getGrowthData: async (): Promise<GrowthData> => {
        return client<GrowthData>('/api/admin/growth');
    },

    // System Health
    getSystemHealth: async (): Promise<SystemHealth> => {
        return client<SystemHealth>('/api/admin/health');
    },

    // Platform Logs
    listLogs: async (limit = 50, offset = 0): Promise<PaginatedLogs> => {
        return client<PaginatedLogs>(`/api/admin/logs?limit=${limit}&offset=${offset}`);
    },

    // Users
    listUsers: async (limit = 50, offset = 0, search = ''): Promise<PaginatedUsers> => {
        const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
        if (search) params.set('search', search);
        return client<PaginatedUsers>(`/api/admin/users?${params.toString()}`);
    },

    // Companies
    listCompanies: async (): Promise<Company[]> => {
        return client<Company[]>('/api/admin/companies');
    },

    getCompanyDetails: async (id: string): Promise<CompanyDetails> => {
        return client<CompanyDetails>(`/api/admin/companies/${id}`);
    },

    updatePlan: async (id: string, plan: string) => {
        return client(`/api/admin/companies/${id}/plan`, {
            method: 'PUT',
            body: JSON.stringify({ plan })
        });
    },

    suspendCompany: async (id: string) => {
        return client(`/api/admin/companies/${id}/suspend`, { method: 'POST' });
    },

    activateCompany: async (id: string) => {
        return client(`/api/admin/companies/${id}/activate`, { method: 'POST' });
    },

    approvePlan: async (id: string) => {
        return client(`/api/admin/companies/${id}/approve-plan`, { method: 'POST' });
    },

    rejectPlan: async (id: string, reason: string) => {
        return client(`/api/admin/companies/${id}/reject-plan`, {
            method: 'POST',
            body: JSON.stringify({ reason })
        });
    },

    impersonateUser: async (id: string): Promise<{ token: string }> => {
        return client<{ token: string }>(`/api/admin/users/${id}/impersonate`, { method: 'POST' });
    },

    getFinancialMetrics: async (): Promise<FinancialMetrics> => {
        return client<FinancialMetrics>('/api/admin/metrics/financial');
    },

    getChurnMetrics: async (): Promise<ChurnMetrics> => {
        return client<ChurnMetrics>('/api/admin/metrics/churn');
    },

    getSecurityData: async (): Promise<SecurityData> => {
        return client<SecurityData>('/api/admin/security/alerts');
    },

    revokeUserSession: async (id: string) => {
        return client(`/api/admin/users/${id}/revoke`, { method: 'POST' });
    },

    reactivateUser: async (id: string) => {
        return client(`/api/admin/users/${id}/reactivate`, { method: 'POST' });
    }
};

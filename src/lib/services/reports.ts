import { client } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import type { ApiResponse, DashboardStats, BalanceSheet, IncomeStatement, TrialBalance, StatementOfAccount } from '$lib/types';

export const reportsService = {
	trialBalance: async (periodId: string) => {
		return client<ApiResponse<TrialBalance>>(ENDPOINTS.REPORTS.TRIAL_BALANCE, {
			params: { period_id: periodId }
		});
	},
	incomeStatement: async (startDate: string, endDate: string) => {
		return client<ApiResponse<IncomeStatement>>(ENDPOINTS.REPORTS.INCOME_STATEMENT, {
			params: { start_date: startDate, end_date: endDate }
		});
	},
	balanceSheet: async (asOfDate: string) => {
		return client<ApiResponse<BalanceSheet>>(ENDPOINTS.REPORTS.BALANCE_SHEET, {
			params: { as_of_date: asOfDate }
		});
	},
	dashboard: async () => {
		return client<ApiResponse<DashboardStats>>(ENDPOINTS.REPORTS.DASHBOARD);
	},
	generalLedger: async (accountId: string, startDate: string, endDate: string) => {
		return client<ApiResponse<unknown>>(ENDPOINTS.REPORTS.GENERAL_LEDGER, {
			params: { account_id: accountId, start_date: startDate, end_date: endDate }
		});
	},
    statementOfAccount: async (contactId: string, startDate: string, endDate: string) => {
        return client<ApiResponse<StatementOfAccount>>(ENDPOINTS.ARAP.STATEMENT, {
            params: { contact_id: contactId, start_date: startDate, end_date: endDate }
        });
    }
};

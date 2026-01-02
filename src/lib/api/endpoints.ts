export const ENDPOINTS = {
	AUTH: {
		LOGIN: '/auth/login',
		REGISTER: '/auth/register',
		ME: '/api/me'
	},
	ACCOUNTS: {
		LIST: '/api/accounts',
		CREATE: '/api/accounts',
		GET: (id: string) => `/api/accounts/${id}`,
		UPDATE: (id: string) => `/api/accounts/${id}`,
		DELETE: (id: string) => `/api/accounts/${id}`
	},
	PERIODS: {
		LIST: '/api/periods',
		CREATE: '/api/periods',
		GET: (id: string) => `/api/periods/${id}`,
		UPDATE: (id: string) => `/api/periods/${id}`,
		DELETE: (id: string) => `/api/periods/${id}`
	},
	JOURNALS: {
		LIST: '/api/journals',
		CREATE: '/api/journals',
		GET: (id: string) => `/api/journals/${id}`,
		UPDATE: (id: string) => `/api/journals/${id}`,
		DELETE: (id: string) => `/api/journals/${id}`,
		PENDING: '/api/journals/pending',
		SUBMIT: (id: string) => `/api/journals/${id}/submit`,
		APPROVE: (id: string) => `/api/journals/${id}/approve`,
		REJECT: (id: string) => `/api/journals/${id}/reject`,
		REVERSE: (id: string) => `/api/journals/${id}/reverse`,
		POST: (id: string) => `/api/journals/${id}/post`
	},

	REPORTS: {
		TRIAL_BALANCE: '/api/reports/trial-balance',
		INCOME_STATEMENT: '/api/reports/income-statement',
		BALANCE_SHEET: '/api/reports/balance-sheet',
		DASHBOARD: '/api/reports/dashboard'
	},
	CLOSING: {
		PREVIEW: (periodId: string) => `/api/closing/preview/${periodId}`,
		PERIOD: '/api/closing/period'
	},
	OPENING_BALANCE: {
		TEMPLATE: '/api/opening-balance/template'
	},
	USERS: {
		LIST: '/api/users',
		CREATE: '/api/users',
		DELETE: (id: string) => `/api/users/${id}`
	}
};



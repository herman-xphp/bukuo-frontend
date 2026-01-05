export const ENDPOINTS = {
	AUTH: {
		LOGIN: '/auth/login',
		REGISTER: '/auth/register',
		ME: '/api/me',
        UPDATE_PROFILE: '/api/users/profile',
        CHANGE_PASSWORD: '/api/users/change-password',
        UNLOCK: '/api/auth/unlock'
	},
	ACCOUNTS: {
		LIST: '/api/accounts',
		CREATE: '/api/accounts',
		GET: (id: string) => `/api/accounts/${id}`,
		UPDATE: (id: string) => `/api/accounts/${id}`,
		DELETE: (id: string) => `/api/accounts/${id}`
	},
    COMPANY: {
        GET: '/api/company',
        UPDATE_PLAN: '/api/company/plan'
    },
	PERIODS: {
		LIST: '/api/periods',
		CREATE: '/api/periods',
		GET: (id: string) => `/api/periods/${id}`,
		UPDATE: (id: string) => `/api/periods/${id}`,
		DELETE: (id: string) => `/api/periods/${id}`
	},
	REPORTS: {
		TRIAL_BALANCE: '/api/reports/trial-balance',
		INCOME_STATEMENT: '/api/reports/income-statement',
		BALANCE_SHEET: '/api/reports/balance-sheet',
		GENERAL_LEDGER: '/api/reports/general-ledger',
		DASHBOARD: '/api/reports/dashboard'
	},
	CLOSING: {
		PREVIEW: (periodId: string) => `/api/closing/preview/${periodId}`,
		PERIOD: '/api/closing/period'
	},
	OPENING_BALANCE: {
		TEMPLATE: '/api/opening-balance/template',
        IMPORT: '/api/opening-balance/import'
	},
	JOURNALS: {
		LIST: '/api/journals',
		PENDING: '/api/journals/pending',
		CREATE: '/api/journals',
		GET: (id: string) => `/api/journals/${id}`,
		UPDATE: (id: string) => `/api/journals/${id}`,
		SUBMIT: (id: string) => `/api/journals/${id}/submit-approval`,
		APPROVE: (id: string) => `/api/journals/${id}/approve`,
		REJECT: (id: string) => `/api/journals/${id}/reject`,
		POST: (id: string) => `/api/journals/${id}/post`,
		REVERSE: (id: string) => `/api/journals/${id}/reverse`
	},
	USERS: {
		LIST: '/api/users',
		CREATE: '/api/users',
		GET: (id: string) => `/api/users/${id}`,
		UPDATE: (id: string) => `/api/users/${id}`,
		DELETE: (id: string) => `/api/users/${id}`,
		RESET_PASSWORD: (id: string) => `/api/users/${id}/reset-password`
	},
	CONTACTS: {
		LIST: '/api/contacts',
		CREATE: '/api/contacts',
		GET: (id: string) => `/api/contacts/${id}`,
		UPDATE: (id: string) => `/api/contacts/${id}`,
		DELETE: (id: string) => `/api/contacts/${id}`
	},
	UNITS: {
		LIST: '/api/units',
		CREATE: '/api/units',
		GET: (id: string) => `/api/units/${id}`,
		DELETE: (id: string) => `/api/units/${id}`
	},
	CATEGORIES: {
		LIST: '/api/product-categories',
		CREATE: '/api/product-categories',
		GET: (id: string) => `/api/product-categories/${id}`,
		UPDATE: (id: string) => `/api/product-categories/${id}`,
		DELETE: (id: string) => `/api/product-categories/${id}`
	},
	PRODUCTS: {
		LIST: '/api/products',
		CREATE: '/api/products',
		GET: (id: string) => `/api/products/${id}`,
		UPDATE: (id: string) => `/api/products/${id}`,
		DELETE: (id: string) => `/api/products/${id}`
	},
	CURRENCIES: {
		LIST: '/api/currencies',
		CREATE: '/api/currencies',
		GET: (id: string) => `/api/currencies/${id}`,
		GET_BASE: '/api/currencies/base',
		UPDATE: (id: string) => `/api/currencies/${id}`,
		DELETE: (id: string) => `/api/currencies/${id}`,
		SET_BASE: (id: string) => `/api/currencies/${id}/set-base`,
		CREATE_PRESET: '/api/currencies/preset'
	},
	EXCHANGE_RATES: {
		LIST: '/api/exchange-rates',
		CREATE: '/api/exchange-rates',
		GET: (id: string) => `/api/exchange-rates/${id}`,
		UPDATE: (id: string) => `/api/exchange-rates/${id}`,
		DELETE: (id: string) => `/api/exchange-rates/${id}`,
		CONVERT: '/api/exchange-rates/convert'
	},
	WAREHOUSES: {
		LIST: '/api/warehouses',
		CREATE: '/api/warehouses',
		GET: (id: string) => `/api/warehouses/${id}`,
		UPDATE: (id: string) => `/api/warehouses/${id}`,
		DELETE: (id: string) => `/api/warehouses/${id}`,
		SET_DEFAULT: (id: string) => `/api/warehouses/${id}/set-default`
	},
	INVENTORY: {
		STOCK: '/api/inventory/stock',
		TRANSACTIONS: '/api/inventory/transactions',
		STOCK_IN: '/api/inventory/stock-in',
		STOCK_OUT: '/api/inventory/stock-out',
        OPNAMES: '/api/inventory/opnames',
        GET_OPNAME: (id: string) => `/api/inventory/opnames/${id}`,
        CREATE_OPNAME: '/api/inventory/opnames',
        APPROVE_OPNAME: (id: string) => `/api/inventory/opnames/${id}/approve`,
        TRANSFERS: '/api/inventory/transfers',
        GET_TRANSFER: (id: string) => `/api/inventory/transfers/${id}`,
        CREATE_TRANSFER: '/api/inventory/transfers',
        APPROVE_TRANSFER: (id: string) => `/api/inventory/transfers/${id}/approve`
	},
	PURCHASING: {
		ORDERS: '/api/purchasing/orders',
		GET_ORDER: (id: string) => `/api/purchasing/orders/${id}`,
		CREATE_ORDER: '/api/purchasing/orders',
		APPROVE_ORDER: (id: string) => `/api/purchasing/orders/${id}/approve`,
		INVOICES: '/api/purchasing/invoices',
		GET_INVOICE: (id: string) => `/api/purchasing/invoices/${id}`,
		CREATE_INVOICE: '/api/purchasing/invoices'
	},
	SALES: {
		INVOICES: '/api/sales/invoices',
		GET_INVOICE: (id: string) => `/api/sales/invoices/${id}`,
		VOID_INVOICE: (id: string) => `/api/sales/invoices/${id}/void`,
		ORDERS: '/api/orders',
		QUOTATIONS: '/api/quotations',
		CREATE_INVOICE: '/api/sales/invoices',
        PAYMENTS: '/api/sales/payments'
	},
	AUDIT: {
		LIST: '/api/audit/logs',
		RANGE: '/api/audit/range',
		SUMMARY: '/api/audit/summary'
	},
	PAYROLL: {
		EMPLOYEES: '/api/payroll/employees',
		GET_EMPLOYEE: (id: string) => `/api/payroll/employees/${id}`,
		CREATE_EMPLOYEE: '/api/payroll/employees',
		UPDATE_EMPLOYEE: (id: string) => `/api/payroll/employees/${id}`,
		PAY_RUNS: '/api/payroll/runs',
		GET_PAY_RUN: (id: string) => `/api/payroll/runs/${id}`,
		CREATE_PAY_RUN: '/api/payroll/runs',
		APPROVE_PAY_RUN: (id: string) => `/api/payroll/runs/${id}/approve`,
		JOB_TITLES: '/api/payroll/job-titles',
		CREATE_JOB_TITLE: '/api/payroll/job-titles',
		UPDATE_JOB_TITLE: (id: string) => `/api/payroll/job-titles/${id}`,
		DELETE_JOB_TITLE: (id: string) => `/api/payroll/job-titles/${id}`,
		DEPARTMENTS: '/api/payroll/departments',
		CREATE_DEPARTMENT: '/api/payroll/departments',
		UPDATE_DEPARTMENT: (id: string) => `/api/payroll/departments/${id}`,
		DELETE_DEPARTMENT: (id: string) => `/api/payroll/departments/${id}`
	},
	ASSETS: {
		LIST: '/api/assets',
		GET: (id: string) => `/api/assets/${id}`,
		CREATE: '/api/assets',
        UPDATE: (id: string) => `/api/assets/${id}`,
		CATEGORIES: '/api/assets/categories',
		CREATE_CATEGORY: '/api/assets/categories',
		DEPRECIATION: '/api/assets/depreciation',
		DISPOSE: (id: string) => `/api/assets/${id}/dispose`
	},
    TAX: {
        RATES: '/api/tax/rates',
        GET_RATE: (id: string) => `/api/tax/rates/${id}`,
        DELETE_RATE: (id: string) => `/api/tax/rates/${id}`,
        RETURNS: '/api/tax/returns',
        GET_RETURN: (id: string) => `/api/tax/returns/${id}`,
        FILE_RETURN: (id: string) => `/api/tax/returns/${id}/file`,
        PAY_RETURN: (id: string) => `/api/tax/returns/${id}/pay`,
    },
    BANKING: {
        ACCOUNTS: '/api/banking/accounts',
        GET_ACCOUNT: (id: string) => `/api/banking/accounts/${id}`,
        CREATE_ACCOUNT: '/api/banking/accounts',
        TRANSACTIONS: '/api/banking/transactions',
        GET_TRANSACTIONS: (id: string) => `/api/banking/accounts/${id}/transactions`,
        RECONCILE: (id: string) => `/api/banking/transactions/${id}/reconcile`
    },
    BUDGETS: {
        LIST: '/api/budgets',
        CREATE: '/api/budgets',
        GET: (id: string) => `/api/budgets/${id}`,
        APPROVE: (id: string) => `/api/budgets/${id}/approve`,
        ACTIVATE: (id: string) => `/api/budgets/${id}/activate`,
        VARIANCE: (id: string) => `/api/budgets/${id}/variance`
    },
    ARAP: {
        SUMMARY: '/api/arap/summary',
        STATEMENT: '/api/arap/statement',
        RECEIVABLES_AGING: '/api/arap/receivables/aging',
        RECEIVABLES_OUTSTANDING: '/api/arap/receivables/outstanding',
        PAYABLES_AGING: '/api/arap/payables/aging',
        PAYABLES_OUTSTANDING: '/api/arap/payables/outstanding'
    },
	DISCOUNTS: {
		LIST: '/api/discounts',
		GET: (id: string) => `/api/discounts/${id}`,
		CREATE: '/api/discounts',
		UPDATE: (id: string) => `/api/discounts/${id}`,
		DELETE: (id: string) => `/api/discounts/${id}`
	},
	UPLOAD: '/api/upload'
};

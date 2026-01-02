export interface Account {
    id?: string; // Optional for creation, required for response
    company_id?: string;
    code: string;
    name: string;
    type: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
    is_postable: boolean;
    is_active?: boolean;
    balance?: number; // Often returned in listing or DTO
    description?: string;
    parent_id?: string;
    created_at?: string;
    updated_at?: string;
}


export interface JournalLine {
    id?: string;
    account_id: string;
    description: string;
    debit_amount: number | string;
    credit_amount: number | string;
}

export interface Journal {
    id?: string;
    description: string;
    entry_date: string; // ISO Date string
    lines: JournalLine[];
    status?: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'POSTED' | 'REJECTED' | 'REVERSED';
    entry_number?: string;
    total_debit?: number;
    total_credit?: number;
    reject_reason?: string;
}


export interface Period {
    id?: string;
    name: string;
    start_date: string; // ISO Date string
    end_date: string;   // ISO Date string
    status?: 'OPEN' | 'CLOSED' | 'LOCKED';
}


export interface ClosingData {
    period_id: string;
    retained_earnings_id: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    company_name: string;
    name: string;
    email: string;
    password: string;
}

export type UserRole = 'OWNER' | 'ADMIN' | 'ACCOUNTANT' | 'VIEWER';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    is_active: boolean;
    company_name?: string;
    created_at?: string;
    updated_at?: string;
}

export interface CreateUserData {
    name: string;
    email: string;
    password: string;
    role: UserRole;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
}

export interface DashboardStats {
    total_revenue: number;
    total_expenses: number;
    net_income: number;
    active_accounts: number;
    recent_journals: Journal[];
}

export interface ClosingPreview {
    net_income: number;
}

export interface ApiResponse<T> {
    data: T;
    message?: string;
    error?: string;
}

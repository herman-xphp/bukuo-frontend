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
    plan?: string;
    is_trial?: boolean;
}

export type RegisterRequest = RegisterData;

export type UserRole = 'OWNER' | 'ADMIN' | 'ACCOUNTANT' | 'VIEWER' | 'CASHIER';

export interface Company {
    id: string;
    name: string;
    tax_id?: string;
    address?: string;
    phone?: string;
    email?: string;
    fiscal_year_start: number;
    plan: string;
    trial_ends_at?: string;
    onboarded: boolean;
    created_at: string;
    updated_at: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    profile_picture?: string;
    role: UserRole;
    is_active: boolean;
    company_id: string;
    company_name?: string;
    created_at?: string;
    updated_at?: string;
}

export interface UpdateProfileRequest {
    name?: string;
    email?: string;
    profile_picture?: string;
}

export interface ChangePasswordRequest {
    old_password?: string;
    new_password?: string;
}

export interface CreateUserData {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    profile_picture?: string;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
}

export interface SalesTrendItem {
    date: string;
    amount: number | string;
}

export interface ExpenseBreakdownItem {
    category: string;
    amount: number | string;
    percentage: number;
}

export interface CashFlowTrendItem {
    date: string;
    incoming: number | string;
    outgoing: number | string;
    net_change: number | string;
}

export interface DashboardStats {
    total_revenue: number;
    total_expenses: number;
    net_income: number;
    active_accounts: number;
    recent_journals: Journal[];
    revenue_growth: number;
    active_account_growth: number;
    sales_trend?: SalesTrendItem[];
    expense_breakdown?: ExpenseBreakdownItem[];
    cash_flow_trend?: CashFlowTrendItem[];
}

export interface ClosingPreview {
    net_income: number;
}

export interface Contact {
    id: string;
    company_id: string;
    name: string;
    type: 'CUSTOMER' | 'SUPPLIER';
    email?: string;
    phone?: string;
    address?: string;
    created_at?: string;
}

export interface Unit {
    id: string;
    name: string;
    symbol: string;
}

export interface Category {
    id: string;
    name: string;
}

export interface Product {
    id: string;
    company_id: string;
    code: string; // Backend: code, Frontend was: sku
    name: string;
    type: 'GOODS' | 'SERVICE';
    category_id?: string;
    unit_id: string;
    description?: string;
    image_url?: string;
    sales_price: string; // Backend sends string for Decimal
    purchase_price: string; // Backend sends string for Decimal
    sales_account_id: string;
    purchase_account_id: string;
    inventory_account_id?: string;
    is_active: boolean;
    min_stock: string; // Backend sends string
    created_at: string;
    updated_at: string;
    
    // Relations (Populated if joined)
    unit?: Unit;
    category?: Category;
}

export interface Warehouse {
    id: string;
    name: string;
    location?: string;
    is_default: boolean;
}

export interface Currency {
    id: string;
    code: string;
    symbol: string;
    is_base: boolean;
    exchange_rate?: number;
}

export interface ExchangeRate {
    id: string;
    from_currency_code: string;
    to_currency_code: string;
    rate: number;
}

export interface InventoryItem {
    product_id: string;
    product_name: string;
    code: string;
    warehouse_id: string;
    warehouse_name: string;
    quantity: number;
}

export interface InventoryTransaction {
    id: string;
    product_id: string;
    product_name: string;
    warehouse_id: string;
    warehouse_name: string;
    type: 'IN' | 'OUT' | 'ADJUSTMENT' | 'TRANSFER';
    quantity: number;
    reference_number?: string;
    created_at: string;
    notes?: string;
}

export interface SalesOrder {
    id: string;
    order_number: string;
    customer_id: string;
    customer_name: string;
    order_date: string;
    status: 'DRAFT' | 'CONFIRMED' | 'SHIPPED' | 'CANCELLED';
    total_amount: number;
}

export interface SalesQuotation {
    id: string;
    quotation_number: string;
    customer_id: string;
    customer_name: string;
    quotation_date: string;
    valid_until: string;
    status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
    total_amount: number;
}

export interface Invoice {
    id: string;
    invoice_number: string;
    date: string;
    due_date: string;
    customer_id: string;
    customer_name: string;
    total_amount: number;
    status: 'DRAFT' | 'PENDING' | 'PAID' | 'PARTIAL' | 'OVERDUE' | 'CANCELLED';
}


export interface ApiResponse<T> {
    data: T;
    message?: string;
    error?: string;
}

// DTOs for Creation
export interface CreateInvoiceItem {
    product_id: string;
    quantity: number;
    price: number;
}

export interface CreateInvoiceRequest {
    customer_id: string;
    invoice_date: string;
    due_date: string;
    items: CreateInvoiceItem[];
    notes?: string;
    reference_no?: string;
}

export interface CreatePurchaseOrderItem {
    product_id: string;
    quantity: number;
    unit_price: number;
}

export interface CreatePurchaseOrderRequest {
    supplier_id: string;
    order_date: string;
    items: CreatePurchaseOrderItem[];
    notes?: string;
}

export interface CreatePurchaseInvoiceRequest {
    supplier_id: string;
    invoice_date: string;
    due_date: string;
    items: CreatePurchaseOrderItem[];
    notes?: string;
    reference_no?: string;
}

export type ListParams = Record<string, string | number | boolean | undefined>;
// Stock Opname
export interface StockOpname {
    id: string;
    opname_no: string;
    warehouse_id: string;
    warehouse_name?: string; // If joined
    opname_date: string;
    status: 'DRAFT' | 'APPROVED' | 'REJECTED';
    notes?: string;
    created_at: string;
}

export interface CreateOpnameItem {
    product_id: string;
    actual_qty: number;
    notes?: string;
}

export interface CreateOpnameRequest {
    warehouse_id: string;
    opname_date: string;
    notes?: string;
    lines: CreateOpnameItem[];
}

// Stock Transfer
export interface StockTransfer {
    id: string;
    transfer_no: string;
    from_warehouse_id: string;
    to_warehouse_id: string;
    from_warehouse_name?: string;
    to_warehouse_name?: string;
    transfer_date: string;
    status: 'DRAFT' | 'APPROVED' | 'REJECTED';
    notes?: string;
    created_at: string;
}

export interface CreateTransferItem {
    product_id: string;
    quantity: number;
}

export interface CreateTransferRequest {
    from_warehouse_id: string;
    to_warehouse_id: string;
    transfer_date: string;
    notes?: string;
    lines: CreateTransferItem[];
}

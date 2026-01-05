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

export type UserRole = 'SUPER_ADMIN' | 'OWNER' | 'ADMIN' | 'ACCOUNTANT' | 'VIEWER' | 'CASHIER';

export interface Company {
    id: string;
    name: string;
    tax_id?: string;
    address?: string;
    phone?: string;
    email?: string;
    fiscal_year_start: number;
    plan: string;
    plan_status?: 'ACTIVE' | 'PENDING_VERIFICATION';
    payment_proof?: string;
    payment_reference?: string;
    trial_ends_at?: string;
    onboarded: boolean;
    suspended_at?: string;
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
    locked_until?: string | null;
    failed_attempts?: number;
    created_at?: string;
    updated_at?: string;
}

export interface AuditLog {
    id: string;
    company_id: string;
    user_id: string;
    user_email: string;
    action: string;
    entity_type: string;
    entity_id: string;
    description: string;
    old_value?: string;
    new_value?: string;
    ip_address?: string;
    user_agent?: string;
    created_at: string;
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
    total_revenue: number;
    total_expenses: number;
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
    order_no: string;
    customer_id: string;
    customer_name: string;
    order_date: string;
    status: 'DRAFT' | 'CONFIRMED' | 'SHIPPED' | 'CANCELLED' | 'COMPLETED';
    total: number;
}

export interface SalesQuotation {
    id: string;
    quotation_no: string;
    customer_id: string;
    customer_name: string;
    quotation_date: string;
    valid_until: string;
    status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
    total: number;
}

export interface InvoiceLine {
    id: string;
    product_id: string;
    product?: Product; // Populated
    quantity: number;
    unit_price: number;
    total: number;
}

export interface Invoice {
    id: string;
    invoice_no: string; // Changed from invoice_number
    invoice_date: string; // Changed from date
    due_date: string;
    customer_id: string;
    customer_name: string;
    total: number; // Changed from total_amount
    status: 'DRAFT' | 'PENDING' | 'PAID' | 'PARTIAL' | 'OVERDUE' | 'CANCELLED';
    
    // Legacy mapping (optional for type safety if needed temporarily)
    invoice_number?: string;
    date?: string;
    total_amount?: number;
    lines?: InvoiceLine[]; // Added lines for detail view
    customer?: Contact; // Added customer for detail view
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
    unit_price: number;
}

export interface CreateInvoiceRequest {
    customer_id: string;
    invoice_no?: string;
    invoice_date: string;
    due_date: string;
    items: CreateInvoiceItem[];
    notes?: string;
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

export interface CreateQuotationItem {
    product_id: string;
    quantity: number;
    unit_price: number;
    description?: string;
    discount_pct?: number;
    tax_pct?: number;
}

export interface CreateQuotationRequest {
    customer_id: string;
    quotation_date: string;
    valid_until: string;
    notes?: string;
    lines: CreateQuotationItem[];
}

export interface CreateOrderItem {
    product_id: string;
    quantity: number;
    unit_price: number;
    description?: string;
    discount_pct?: number;
    tax_pct?: number;
}

export interface CreateOrderRequest {
    customer_id: string;
    quotation_id?: string;
    order_date: string;
    delivery_date?: string;
    notes?: string;
    lines: CreateOrderItem[];
}

export interface CreatePurchaseInvoiceRequest {
    supplier_id: string;
    invoice_date: string;
    due_date: string;
    items: CreatePurchaseOrderItem[];
    notes?: string;
    reference_no?: string;
}

export interface PaymentInvoiceInput {
    invoice_id: string;
    paid_amount: number;
}

export interface ReceivePaymentRequest {
    payment_date: string;
    contact_id: string;
    bank_account_id: string;
    method: 'CASH' | 'TRANSFER' | 'CHECK';
    notes?: string;
    invoices: PaymentInvoiceInput[];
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
export interface TaxRate {
    id: string;
    name: string;
    code: string;
    type: 'VAT' | 'INCOME' | 'LUXURY' | 'WITHHOLD';
    rate: number;
    sales_account_id: string;
    purchase_account_id: string;
    description?: string;
    created_at: string;
}

export interface Discount {
	id: string;
	company_id: string;
	name: string;
	code: string;
	type: 'PERCENTAGE' | 'FIXED';
	value: number;
	start_date?: string;
	end_date?: string;
	min_purchase_amount: number;
	is_active: boolean;
	created_at: string;
	updated_at: string;
}

export interface BankAccount {
    id: string;
    company_id: string;
    account_id: string; // Linked GL account
    bank_name: string;
    account_number: string;
    account_name: string;
    currency_code: string;
    description?: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    
    // Joined fields
    account_code?: string;
    current_balance?: number;
}

export interface BankTransaction {
    id: string;
    bank_account_id: string;
    transaction_date: string;
    amount: number;
    type: 'DEBIT' | 'CREDIT';
    description: string;
    reference_number?: string;
    status: 'PENDING' | 'CLEARED' | 'RECONCILED';
    created_at: string;
}

export interface CreateBankAccountRequest {
    account_id: string;
    bank_name: string;
    account_number: string;
    account_name: string;
    currency_code: string;
    description?: string;
}

export interface CreateBankTransactionRequest {
    bank_account_id: string;
    transaction_date: string;
    amount: number;
    type: 'DEBIT' | 'CREDIT';
    description: string;
    reference_number?: string;
}

export interface Budget {
    id: string;
    company_id: string;
    period_id: string;
    period_name?: string;
    name: string;
    total_amount: number;
    status: 'DRAFT' | 'APPROVED' | 'ACTIVE' | 'CLOSED';
    created_at: string;
}

export interface CreateBudgetRequest {
    period_id: string;
    name: string;
    items: { account_id: string; amount: number }[];
}

export interface ARAPSummary {
    total_receivables: number;
    total_payables: number;
    overdue_receivables: number;
    overdue_payables: number;
}

export interface AgingReportItem {
    contact_id: string;
    contact_name: string;
    current: number;
    days_1_30: number;
    days_31_60: number;
    days_61_90: number;
    days_90_plus: number;
    total: number;
}

export interface TaxReturn {
    id: string;
    tax_rate_id: string;
    period_id: string;
    filing_date: string;
    status: 'DRAFT' | 'FILED' | 'PAID';
    total_tax_due: number;
    total_tax_collected: number;
    total_tax_paid: number;
}

export interface ImportOpeningBalanceRequest {
    accounts?: { code: string; debit?: number; credit?: number }[];
    contacts?: { name: string; type: 'CUSTOMER' | 'SUPPLIER'; email?: string }[];
    inventory?: { product_code: string; quantity: number; cost: number; warehouse_code: string }[];
}

export interface BudgetVariance {
    budget_id: string;
    total_budget: number;
    total_actual: number;
    variance: number;
    variance_pct: number;
    items: {
        account_id: string;
        account_name: string;
        budget: number;
        actual: number;
        variance: number;
        variance_pct: number;
    }[];
}

// --- Accounting Reports ---

export interface BalanceSheetItem {
    account_code: string;
    account_name: string;
    balance: number;
}

export interface BalanceSheet {
    company_id: string;
    as_of_date: string;
    assets: BalanceSheetItem[];
    liabilities: BalanceSheetItem[];
    equity: BalanceSheetItem[];
    total_assets: number;
    total_liabilities: number;
    total_equity: number;
    is_balanced: boolean;
}

export interface IncomeStatementItem {
    account_code: string;
    account_name: string;
    amount: number;
}

export interface IncomeStatement {
    company_id: string;
    start_date: string;
    end_date: string;
    revenue: IncomeStatementItem[];
    expenses: IncomeStatementItem[];
    total_revenue: number;
    total_expenses: number;
    net_income: number;
}

export interface TrialBalanceItem {
    account_id: string;
    account_code: string;
    account_name: string;
    account_type: string;
    debit: number;
    credit: number;
}

export interface TrialBalance {
    company_id: string;
    period_id: string;
    start_date: string;
    end_date: string;
    items: TrialBalanceItem[];
    total_debit: number;
    total_credit: number;
    is_balanced: boolean;
}

export interface StatementLine {
    date: string;
    transaction_no: string;
    description: string;
    debit: number;
    credit: number;
    balance: number;
    due_date?: string;
    reference?: string;
}

export interface StatementOfAccount {
    customer: Contact;
    company: Company;
    start_date: string;
    end_date: string;
    opening_balance: number;
    closing_balance: number;
    total_debit: number;
    total_credit: number;
    lines: StatementLine[];
}

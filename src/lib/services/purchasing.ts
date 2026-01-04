import { client } from '$lib/api/client';
import { ENDPOINTS } from '$lib/api/endpoints';
import type { 
    ApiResponse, 
    CreatePurchaseOrderRequest, 
    CreatePurchaseInvoiceRequest 
} from '$lib/types';

export interface PurchaseOrder {
    id: string;
    company_id: string;
    order_no: string;
    supplier_id: string;
    supplier_name?: string;
    order_date: string;
    delivery_date?: string;
    status: string;
    subtotal: number;
    tax_amount: number;
    discount_amount: number;
    total: number;
    notes?: string;
    created_at: string;
}

export interface PurchaseInvoice {
    id: string;
    invoice_no: string;
    supplier_id: string;
    supplier_name?: string;
    invoice_date: string;
    due_date: string;
    status: string;
    total: number;
}

export const purchasingService = {
    listOrders: async () => client<ApiResponse<PurchaseOrder[]>>(ENDPOINTS.PURCHASING.ORDERS),
    getOrder: async (id: string) => client<ApiResponse<PurchaseOrder>>(ENDPOINTS.PURCHASING.GET_ORDER(id)),
    createOrder: async (data: CreatePurchaseOrderRequest) => client(ENDPOINTS.PURCHASING.CREATE_ORDER, { method: 'POST', body: JSON.stringify(data) }),
    approveOrder: async (id: string) => client(ENDPOINTS.PURCHASING.APPROVE_ORDER(id), { method: 'POST' }),
    
    listInvoices: async () => client<ApiResponse<PurchaseInvoice[]>>(ENDPOINTS.PURCHASING.INVOICES),
    getInvoice: async (id: string) => client<ApiResponse<PurchaseInvoice>>(ENDPOINTS.PURCHASING.GET_INVOICE(id)),
    createInvoice: async (data: CreatePurchaseInvoiceRequest) => client(ENDPOINTS.PURCHASING.CREATE_INVOICE, { method: 'POST', body: JSON.stringify(data) }),
};

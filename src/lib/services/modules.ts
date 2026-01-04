import { client } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import type { 
    ApiResponse, 
    Contact, 
    Unit, 
    Category, 
    Product, 
    Warehouse, 
    Currency,
    InventoryItem,
    InventoryTransaction,
    Invoice,
    SalesOrder,
    SalesQuotation,
    CreateInvoiceRequest,
    ListParams
} from '$lib/types';

export const inventoryService = {
    listStock: async () => client<ApiResponse<InventoryItem[]>>(ENDPOINTS.INVENTORY.STOCK),
    listTransactions: async () => client<ApiResponse<InventoryTransaction[]>>(ENDPOINTS.INVENTORY.TRANSACTIONS),
    stockIn: async (data: { transaction_no: string; product_id: string; warehouse_id: string; quantity: number | string; notes?: string; unit_cost?: number | string }) => 
        client(ENDPOINTS.INVENTORY.STOCK_IN, { method: 'POST', body: JSON.stringify(data) }),
    stockOut: async (data: { transaction_no: string; product_id: string; warehouse_id: string; quantity: number | string; notes?: string }) => 
        client(ENDPOINTS.INVENTORY.STOCK_OUT, { method: 'POST', body: JSON.stringify(data) })
};

export const salesService = {
    listInvoices: async () => client<ApiResponse<Invoice[]>>(ENDPOINTS.SALES.INVOICES),
    listOrders: async () => client<ApiResponse<SalesOrder[]>>(ENDPOINTS.SALES.ORDERS),
    listQuotations: async () => client<ApiResponse<SalesQuotation[]>>(ENDPOINTS.SALES.QUOTATIONS),
    createInvoice: async (data: CreateInvoiceRequest) => client(ENDPOINTS.SALES.CREATE_INVOICE, { method: 'POST', body: JSON.stringify(data) }),
    getInvoice: async (id: string) => client<ApiResponse<Invoice>>(ENDPOINTS.SALES.GET_INVOICE(id)),
    voidInvoice: async (id: string) => client(ENDPOINTS.SALES.VOID_INVOICE(id), { method: 'POST' })
};

export const contactsService = {
    list: async (params?: ListParams) => {
        const query = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
        return client<ApiResponse<Contact[]>>(ENDPOINTS.CONTACTS.LIST + query);
    },
    create: async (data: Partial<Contact>) => client(ENDPOINTS.CONTACTS.CREATE, { method: 'POST', body: JSON.stringify(data) }),
    update: async (id: string, data: Partial<Contact>) => client(ENDPOINTS.CONTACTS.UPDATE(id), { method: 'PUT', body: JSON.stringify(data) }),
    delete: async (id: string) => client(ENDPOINTS.CONTACTS.DELETE(id), { method: 'DELETE' })
};

export const productsService = {
    list: async (params?: ListParams) => {
        const query = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
        return client<ApiResponse<Product[]>>(ENDPOINTS.PRODUCTS.LIST + query);
    },
    create: async (data: Partial<Product>) => client(ENDPOINTS.PRODUCTS.CREATE, { method: 'POST', body: JSON.stringify(data) }),
    update: async (id: string, data: Partial<Product>) => client(ENDPOINTS.PRODUCTS.UPDATE(id), { method: 'PUT', body: JSON.stringify(data) }),
    delete: async (id: string) => client(ENDPOINTS.PRODUCTS.DELETE(id), { method: 'DELETE' })
};

export const commonService = {
    units: {
        list: async () => client<ApiResponse<Unit[]>>(ENDPOINTS.UNITS.LIST),
        create: async (data: Partial<Unit>) => client(ENDPOINTS.UNITS.CREATE, { method: 'POST', body: JSON.stringify(data) }),
        delete: async (id: string) => client(ENDPOINTS.UNITS.DELETE(id), { method: 'DELETE' })
    },
    categories: {
        list: async () => client<ApiResponse<Category[]>>(ENDPOINTS.CATEGORIES.LIST),
        create: async (data: Partial<Category>) => client(ENDPOINTS.CATEGORIES.CREATE, { method: 'POST', body: JSON.stringify(data) }),
        delete: async (id: string) => client(ENDPOINTS.CATEGORIES.DELETE(id), { method: 'DELETE' })
    },
    warehouses: {
        list: async () => client<ApiResponse<Warehouse[]>>(ENDPOINTS.WAREHOUSES.LIST),
        create: async (data: Partial<Warehouse>) => client(ENDPOINTS.WAREHOUSES.CREATE, { method: 'POST', body: JSON.stringify(data) }),
        delete: async (id: string) => client(ENDPOINTS.WAREHOUSES.DELETE(id), { method: 'DELETE' })
    },
    currencies: {
        list: async () => client<ApiResponse<Currency[]>>(ENDPOINTS.CURRENCIES.LIST),
        create: async (data: Partial<Currency>) => client(ENDPOINTS.CURRENCIES.CREATE, { method: 'POST', body: JSON.stringify(data) }),
        delete: async (id: string) => client(ENDPOINTS.CURRENCIES.DELETE(id), { method: 'DELETE' })
    }
};

export const uploadService = {
    upload: async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        return client<{ url: string; filename: string }>(ENDPOINTS.UPLOAD, { 
            method: 'POST', 
            body: formData 
        });
    }
};

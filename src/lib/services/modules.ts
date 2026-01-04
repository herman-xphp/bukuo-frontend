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
    Invoice,
    SalesOrder,
    SalesQuotation,
    CreateQuotationRequest,
    CreateOrderRequest,
    CreateInvoiceRequest,
    ListParams,
    TaxRate,
    Discount
} from '$lib/types';

// Export services from dedicated files
export { inventoryService } from './inventory';
export { purchasingService } from './purchasing';
export { accountsService } from './accounts';

export const salesService = {
    listInvoices: async () => client<ApiResponse<Invoice[]>>(ENDPOINTS.SALES.INVOICES),
    listOrders: async () => client<ApiResponse<SalesOrder[]>>(ENDPOINTS.SALES.ORDERS),
    createOrder: async (data: CreateOrderRequest) => client(ENDPOINTS.SALES.ORDERS, { method: 'POST', body: JSON.stringify(data) }),
    listQuotations: async () => client<ApiResponse<SalesQuotation[]>>(ENDPOINTS.SALES.QUOTATIONS),
    createQuotation: async (data: CreateQuotationRequest) => client(ENDPOINTS.SALES.QUOTATIONS, { method: 'POST', body: JSON.stringify(data) }),
    createInvoice: async (data: CreateInvoiceRequest) => client(ENDPOINTS.SALES.CREATE_INVOICE, { method: 'POST', body: JSON.stringify(data) }),
    getInvoice: async (id: string) => client<ApiResponse<Invoice>>(ENDPOINTS.SALES.GET_INVOICE(id)),
    voidInvoice: async (id: string) => client(ENDPOINTS.SALES.VOID_INVOICE(id), { method: 'POST' }),
    
    // Quotations
    getQuotation: async (id: string) => client<ApiResponse<SalesQuotation>>(ENDPOINTS.SALES.QUOTATIONS + `/${id}`),
    acceptQuotation: async (id: string) => client(ENDPOINTS.SALES.QUOTATIONS + `/${id}/accept`, { method: 'POST' }),
    rejectQuotation: async (id: string) => client(ENDPOINTS.SALES.QUOTATIONS + `/${id}/reject`, { method: 'POST' }),
    sendQuotation: async (id: string) => client(ENDPOINTS.SALES.QUOTATIONS + `/${id}/send`, { method: 'POST' }),
    deleteQuotation: async (id: string) => client(ENDPOINTS.SALES.QUOTATIONS + `/${id}`, { method: 'DELETE' }),

    // Orders
    getOrder: async (id: string) => client<ApiResponse<SalesOrder>>(ENDPOINTS.SALES.ORDERS + `/${id}`),
    confirmOrder: async (id: string) => client(ENDPOINTS.SALES.ORDERS + `/${id}/confirm`, { method: 'POST' }),
    cancelOrder: async (id: string) => client(ENDPOINTS.SALES.ORDERS + `/${id}/cancel`, { method: 'POST' })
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
    discounts: {
        list: async (params?: ListParams) => {
            const query = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
            return client<ApiResponse<Discount[]>>(ENDPOINTS.DISCOUNTS.LIST + query);
        },
        get: async (id: string) => client<ApiResponse<Discount>>(ENDPOINTS.DISCOUNTS.GET(id)),
        create: async (data: Partial<Discount>) => client<ApiResponse<Discount>>(ENDPOINTS.DISCOUNTS.CREATE, { method: 'POST', body: JSON.stringify(data) }),
        update: async (id: string, data: Partial<Discount>) => client<ApiResponse<Discount>>(ENDPOINTS.DISCOUNTS.UPDATE(id), { method: 'PUT', body: JSON.stringify(data) }),
        delete: async (id: string) => client(ENDPOINTS.DISCOUNTS.DELETE(id), { method: 'DELETE' }),
    },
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
    },
    taxes: {
        list: async () => client<ApiResponse<TaxRate[]>>(ENDPOINTS.TAX.RATES),
        create: async (data: Partial<TaxRate>) => client(ENDPOINTS.TAX.RATES, { method: 'POST', body: JSON.stringify(data) }),
        delete: async (id: string) => client(ENDPOINTS.TAX.DELETE_RATE(id), { method: 'DELETE' })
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

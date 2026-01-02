import { client } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import type { ApiResponse, PaginatedResponse } from '$lib/types';

// Generic types for entities (can be expanded in types.ts later)
interface Contact { id: string; name: string; type: 'CUSTOMER' | 'SUPPLIER'; email?: string; phone?: string; }
interface Unit { id: string; name: string; symbol: string; }
interface Category { id: string; name: string; }
interface Product { id: string; name: string; sku: string; price: number; }
interface Warehouse { id: string; name: string; location?: string; is_default: boolean; }
interface Currency { id: string; code: string; symbol: string; is_base: boolean; }
interface ExchangeRate { id: string; from_currency_id: string; to_currency_id: string; rate: number; }

export const inventoryService = {
    listStock: async () => client<ApiResponse<any>>(ENDPOINTS.INVENTORY.STOCK),
    listTransactions: async () => client<ApiResponse<any>>(ENDPOINTS.INVENTORY.TRANSACTIONS),
    stockIn: async (data: any) => client(ENDPOINTS.INVENTORY.STOCK_IN, { method: 'POST', body: JSON.stringify(data) }),
    stockOut: async (data: any) => client(ENDPOINTS.INVENTORY.STOCK_OUT, { method: 'POST', body: JSON.stringify(data) })
};

export const salesService = {
    listInvoices: async () => client<ApiResponse<any>>(ENDPOINTS.SALES.INVOICES),
    listOrders: async () => client<ApiResponse<any>>(ENDPOINTS.SALES.ORDERS),
    listQuotations: async () => client<ApiResponse<any>>(ENDPOINTS.SALES.QUOTATIONS),
    createInvoice: async (data: any) => client(ENDPOINTS.SALES.CREATE_INVOICE, { method: 'POST', body: JSON.stringify(data) })
};

export const contactsService = {
    list: async () => client<ApiResponse<Contact[]>>(ENDPOINTS.CONTACTS.LIST),
    create: async (data: any) => client(ENDPOINTS.CONTACTS.CREATE, { method: 'POST', body: JSON.stringify(data) }),
    update: async (id: string, data: any) => client(ENDPOINTS.CONTACTS.UPDATE(id), { method: 'PUT', body: JSON.stringify(data) }),
    delete: async (id: string) => client(ENDPOINTS.CONTACTS.DELETE(id), { method: 'DELETE' })
};

export const productsService = {
    list: async () => client<ApiResponse<Product[]>>(ENDPOINTS.PRODUCTS.LIST),
    create: async (data: any) => client(ENDPOINTS.PRODUCTS.CREATE, { method: 'POST', body: JSON.stringify(data) }),
    delete: async (id: string) => client(ENDPOINTS.PRODUCTS.DELETE(id), { method: 'DELETE' })
};

export const commonService = {
    units: {
        list: async () => client<ApiResponse<Unit[]>>(ENDPOINTS.UNITS.LIST),
        create: async (data: any) => client(ENDPOINTS.UNITS.CREATE, { method: 'POST', body: JSON.stringify(data) }),
        delete: async (id: string) => client(ENDPOINTS.UNITS.DELETE(id), { method: 'DELETE' })
    },
    categories: {
        list: async () => client<ApiResponse<Category[]>>(ENDPOINTS.CATEGORIES.LIST),
        create: async (data: any) => client(ENDPOINTS.CATEGORIES.CREATE, { method: 'POST', body: JSON.stringify(data) }),
        delete: async (id: string) => client(ENDPOINTS.CATEGORIES.DELETE(id), { method: 'DELETE' })
    },
    warehouses: {
        list: async () => client<ApiResponse<Warehouse[]>>(ENDPOINTS.WAREHOUSES.LIST),
        create: async (data: any) => client(ENDPOINTS.WAREHOUSES.CREATE, { method: 'POST', body: JSON.stringify(data) }),
        delete: async (id: string) => client(ENDPOINTS.WAREHOUSES.DELETE(id), { method: 'DELETE' })
    },
    currencies: {
        list: async () => client<ApiResponse<Currency[]>>(ENDPOINTS.CURRENCIES.LIST),
        create: async (data: any) => client(ENDPOINTS.CURRENCIES.CREATE, { method: 'POST', body: JSON.stringify(data) }),
        delete: async (id: string) => client(ENDPOINTS.CURRENCIES.DELETE(id), { method: 'DELETE' })
    }
};

import { client } from '$lib/api/client';
import { ENDPOINTS } from '$lib/api/endpoints';
import type { 
    ApiResponse, 
    InventoryItem, 
    InventoryTransaction, 
    StockOpname, 
    CreateOpnameRequest,
    StockTransfer,
    CreateTransferRequest,
    ListParams
} from '$lib/types';

export const inventoryService = {
    // Basic Inventory
    listStock: async (params?: ListParams) => {
        const query = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
        return client<ApiResponse<InventoryItem[]>>(ENDPOINTS.INVENTORY.STOCK + query);
    },
    listTransactions: async (params?: ListParams) => {
        const query = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
        return client<ApiResponse<InventoryTransaction[]>>(ENDPOINTS.INVENTORY.TRANSACTIONS + query);
    },
    stockIn: async (data: { transaction_no: string; product_id: string; warehouse_id: string; quantity: number | string; notes?: string; unit_cost?: number | string }) => 
        client(ENDPOINTS.INVENTORY.STOCK_IN, { method: 'POST', body: JSON.stringify(data) }),
    stockOut: async (data: { transaction_no: string; product_id: string; warehouse_id: string; quantity: number | string; notes?: string }) => 
        client(ENDPOINTS.INVENTORY.STOCK_OUT, { method: 'POST', body: JSON.stringify(data) }),

    // Advanced Inventory: Opname
    listOpnames: async (params?: ListParams) => {
        const query = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
        return client<ApiResponse<StockOpname[]>>(ENDPOINTS.INVENTORY.OPNAMES + query);
    },
    getOpname: async (id: string) => client<ApiResponse<StockOpname>>(ENDPOINTS.INVENTORY.GET_OPNAME(id)),
    createOpname: async (data: CreateOpnameRequest) => client(ENDPOINTS.INVENTORY.CREATE_OPNAME, { method: 'POST', body: JSON.stringify(data) }),
    approveOpname: async (id: string) => client(ENDPOINTS.INVENTORY.APPROVE_OPNAME(id), { method: 'POST' }),

    // Advanced Inventory: Transfer
    listTransfers: async (params?: ListParams) => {
        const query = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
        return client<ApiResponse<StockTransfer[]>>(ENDPOINTS.INVENTORY.TRANSFERS + query);
    },
    getTransfer: async (id: string) => client<ApiResponse<StockTransfer>>(ENDPOINTS.INVENTORY.GET_TRANSFER(id)),
    createTransfer: async (data: CreateTransferRequest) => client(ENDPOINTS.INVENTORY.CREATE_TRANSFER, { method: 'POST', body: JSON.stringify(data) }),
    approveTransfer: async (id: string) => client(ENDPOINTS.INVENTORY.APPROVE_TRANSFER(id), { method: 'POST' }) // If approval needed
};

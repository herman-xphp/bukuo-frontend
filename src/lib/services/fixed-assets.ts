import { client } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import type { ApiResponse, PaginatedResponse } from '$lib/types';

export interface FixedAsset {
    id: string;
    asset_code: string;
    name: string;
    description?: string;
    category_id: string;
    acquisition_date: string;
    acquisition_cost: number;
    residual_value: number;
    useful_life_months: number;
    depreciation_method: 'STRAIGHT_LINE' | 'DECLINING_BALANCE' | 'DOUBLE_DECLINING' | 'SUM_OF_YEARS';
    accumulated_depreciation: number;
    net_book_value: number;
    status: 'ACTIVE' | 'DISPOSED' | 'SOLD' | 'WRITTEN_OFF';
    location?: string;
}

export interface AssetCategory {
    id: string;
    name: string;
    default_life_months: number;
    default_method: string;
}

export const fixedAssetService = {
    list: async (params?: { page?: number; limit?: number; q?: string }) => {
        return client<ApiResponse<FixedAsset[] | PaginatedResponse<FixedAsset>>>(ENDPOINTS.ASSETS.LIST, {
            params: params as Record<string, string>
        });
    },
    get: async (id: string) => {
        return client<ApiResponse<FixedAsset>>(ENDPOINTS.ASSETS.GET(id));
    },
    create: async (data: Partial<FixedAsset>) => {
        return client<ApiResponse<FixedAsset>>(ENDPOINTS.ASSETS.CREATE, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    update: async (id: string, data: Partial<FixedAsset>) => {
        return client<ApiResponse<FixedAsset>>(ENDPOINTS.ASSETS.UPDATE(id), {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    depreciate: async (periodId: string) => {
        return client<ApiResponse<Record<string, unknown>>>(ENDPOINTS.ASSETS.DEPRECIATION, {
            method: 'POST',
            body: JSON.stringify({ period_id: periodId })
        });
    },
    listCategories: async () => {
        return client<ApiResponse<AssetCategory[]>>(ENDPOINTS.ASSETS.CATEGORIES);
    }
};

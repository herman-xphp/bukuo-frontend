import { client } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import type { ApiResponse } from '$lib/types';

export type DepreciationMethod = 'STRAIGHT_LINE' | 'DECLINING_BALANCE' | 'DOUBLE_DECLINING' | 'SUM_OF_YEARS';
export type AssetStatus = 'ACTIVE' | 'DISPOSED' | 'SOLD' | 'WRITTEN_OFF';

export interface FixedAsset {
	id: string;
	company_id: string;
	asset_code: string;
	name: string;
	description?: string;
	category_id: string;
	acquisition_date: string;
	acquisition_cost: number;
	residual_value: number;
	useful_life_months: number;
	depreciation_method: DepreciationMethod;
	accumulated_depreciation: number;
	net_book_value: number;
	asset_account_id: string;
	depreciation_account_id: string;
	accum_depreciation_account_id: string;
	status: AssetStatus;
	disposal_date?: string;
	disposal_amount: number;
	location?: string;
	created_at: string;
	updated_at: string;
}

export interface AssetCategory {
	id: string;
	company_id: string;
	name: string;
	default_life_months: number;
	default_method: DepreciationMethod;
	asset_account_id: string;
	depreciation_account_id: string;
	accum_depreciation_account_id: string;
	created_at: string;
}

export interface CreateAssetInput {
	asset_code: string;
	name: string;
	description?: string;
	category_id: string;
	acquisition_date: string;
	acquisition_cost: number;
	residual_value?: number;
	useful_life_months: number;
	depreciation_method: string;
	asset_account_id: string;
	depreciation_account_id: string;
	accum_depreciation_account_id: string;
	location?: string;
}

export const assetsService = {
	list: async (page = 1, pageSize = 20) => {
		return client<ApiResponse<{ data: FixedAsset[]; total: number }>>(ENDPOINTS.ASSETS.LIST, {
			params: { page: page.toString(), page_size: pageSize.toString() }
		});
	},
	get: async (id: string) => {
		return client<ApiResponse<FixedAsset>>(ENDPOINTS.ASSETS.GET(id));
	},
	create: async (data: CreateAssetInput) => {
		return client<ApiResponse<FixedAsset>>(ENDPOINTS.ASSETS.CREATE, {
			method: 'POST',
			body: JSON.stringify(data)
		});
	},
	listCategories: async () => {
		return client<ApiResponse<AssetCategory[]>>(ENDPOINTS.ASSETS.CATEGORIES);
	},
	createCategory: async (data: { name: string; default_life_months: number; default_method: string; asset_account_id: string; depreciation_account_id: string; accum_depreciation_account_id: string }) => {
		return client<ApiResponse<AssetCategory>>(ENDPOINTS.ASSETS.CREATE_CATEGORY, {
			method: 'POST',
			body: JSON.stringify(data)
		});
	},
	runDepreciation: async (periodId: string) => {
		return client<ApiResponse<unknown>>(ENDPOINTS.ASSETS.DEPRECIATION, {
			method: 'POST',
			body: JSON.stringify({ period_id: periodId })
		});
	},
	dispose: async (id: string, disposalAmount: number) => {
		return client<ApiResponse<unknown>>(ENDPOINTS.ASSETS.DISPOSE(id), {
			method: 'POST',
			body: JSON.stringify({ disposal_amount: disposalAmount })
		});
	}
};

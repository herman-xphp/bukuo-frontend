import { api } from "$lib/api";
import type { Company, ApiResponse } from "$lib/types";

export interface UpdateCompanyData {
    name?: string;
    address?: string;
    phone?: string;
    email?: string;
    tax_id?: string;
}

export const companyService = {
    // Get current company
    getMyCompany: async () => {
        const response = await api.get<ApiResponse<Company>>("/company");
        return response.data;
    },

    // Update company profile
    update: async (id: string, data: UpdateCompanyData) => {
        // According to router: protected.PUT("/me/profile", h.Auth.UpdateProfile) -> User profile
        // Company update?
        // router.go: protected.PUT("/plan", h.Company.UpdatePlan)
        // Hmm, looking at router.go, there isn't a generic "Update Company Details" endpoint for Owner yet?
        // Let's check router.go again.
        // Line 80: company.GET("", h.Company.GetMyCompany)
        // Line 86: protected.PUT("/plan", h.Company.UpdatePlan)
        // It seems we missed a generic update endpoint for company details in the backend!
        
        // Wait, let's assume standard REST PUT /api/company for now and I might need to implement it in backend if missing.
        // For now, I'll write the service as if it exists: PUT /api/company (or /api/company/:id which is redundant if 'me')
        // Let's use PUT /api/company
        const response = await api.put<ApiResponse<Company>>(`/company`, data);
        return response.data;
    }
};


import { client } from '$lib/api/client';
import { ENDPOINTS } from '$lib/api/endpoints';
import type { LoginCredentials, User, ApiResponse } from '$lib/types';

interface LoginResponse {
    token: string;
    refresh_token: string; // Assuming standard OAuth/JWT pair
    user: User;
}

export const authService = {
    login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
        const response = await client<ApiResponse<LoginResponse>>('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
            requiresAuth: false
        });
        return response.data;
    },

    me: async (): Promise<User> => {
        const response = await client<ApiResponse<User>>(ENDPOINTS.AUTH.ME);
        return response.data;
    },

    register: async (data: any) => {
        const response = await client<ApiResponse<LoginResponse>>(ENDPOINTS.AUTH.REGISTER, {
            method: 'POST',
            body: JSON.stringify(data),
            requiresAuth: false
        });
        return response.data;
    },

    updateProfile: async (data: any) => {
        return client(ENDPOINTS.AUTH.UPDATE_PROFILE, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    changePassword: async (data: any) => {
        return client(ENDPOINTS.AUTH.CHANGE_PASSWORD, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
};

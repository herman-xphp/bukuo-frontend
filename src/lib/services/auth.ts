
import { client } from '$lib/api/client';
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
        const response = await client<ApiResponse<User>>('/auth/me');
        return response.data;
    }
};

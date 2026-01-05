import { client } from './client';


type RequestOptions = Omit<RequestInit, 'method'> & {
    requiresAuth?: boolean;
    params?: Record<string, string>;
};

export const api = {
    get: <T>(url: string, options?: RequestOptions) => {
        return client<T>(url, { ...options, method: 'GET' });
    },
    post: <T>(url: string, body?: any, options?: RequestOptions) => {
        return client<T>(url, { 
            ...options, 
            method: 'POST',
            body: body instanceof FormData ? body : JSON.stringify(body)
        });
    },
    put: <T>(url: string, body?: any, options?: RequestOptions) => {
        return client<T>(url, { 
            ...options, 
            method: 'PUT',
            body: body instanceof FormData ? body : JSON.stringify(body)
        });
    },
    delete: <T>(url: string, options?: RequestOptions) => {
        return client<T>(url, { ...options, method: 'DELETE' });
    }
};

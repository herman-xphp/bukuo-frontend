import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Mock } from 'vitest';
import { adminService } from './admin';

// Mock the client to avoid actual fetch calls
vi.mock('$lib/api/client', () => ({
    client: vi.fn()
}));

import { client } from '$lib/api/client';

describe('adminService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('getStats calls correct endpoint', async () => {
        const mockStats = { total_companies: 5 };
        (client as Mock).mockResolvedValue(mockStats);

        const result = await adminService.getStats();

        expect(client).toHaveBeenCalledWith('/api/admin/stats');
        expect(result).toEqual(mockStats);
    });

    it('listCompanies calls admin companies endpoint', async () => {
        const mockCompanies = [{ id: '1', name: 'Test' }];
        (client as Mock).mockResolvedValue(mockCompanies);

        const result = await adminService.listCompanies();

        expect(client).toHaveBeenCalledWith('/api/admin/companies');
        expect(result).toEqual(mockCompanies);
    });

    it('updatePlan calls PUT with correct body', async () => {
        (client as Mock).mockResolvedValue({ message: 'ok' });

        await adminService.updatePlan('company-123', 'Pro');

        expect(client).toHaveBeenCalledWith('/api/admin/companies/company-123/plan', {
            method: 'PUT',
            body: JSON.stringify({ plan: 'Pro' })
        });
    });

    it('suspendCompany calls POST', async () => {
        (client as Mock).mockResolvedValue({ message: 'ok' });

        await adminService.suspendCompany('company-123');

        expect(client).toHaveBeenCalledWith('/api/admin/companies/company-123/suspend', {
            method: 'POST'
        });
    });

    it('getSystemHealth calls health endpoint', async () => {
        const mockHealth = { status: 'healthy' };
        (client as Mock).mockResolvedValue(mockHealth);

        const result = await adminService.getSystemHealth();

        expect(client).toHaveBeenCalledWith('/api/admin/health');
        expect(result).toEqual(mockHealth);
    });
});

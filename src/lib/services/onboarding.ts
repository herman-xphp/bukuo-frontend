
import { client } from '$lib/api/client';

export const onboardingService = {
    complete: async (data: { industry: string; seed_data: boolean }) => {
        return client('/api/onboarding/complete', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
};

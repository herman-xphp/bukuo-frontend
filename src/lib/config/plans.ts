export type PlanType = 'Starter' | 'Pro' | 'Enterprise';

export interface PlanConfig {
    name: PlanType;
    features: {
        accounting: boolean;
        purchasing: boolean;
        inventory: boolean;
        payroll: boolean;
        assets: boolean;
        multiWarehouse: boolean;
        reportsAdvanced: boolean;
        pos: boolean;
    };
}

export const PLANS: Record<PlanType, PlanConfig> = {
    'Starter': {
        name: 'Starter',
        features: {
            accounting: false,
            purchasing: false,
            inventory: true,
            payroll: false,
            assets: false,
            multiWarehouse: false,
            reportsAdvanced: false,
            pos: true
        }
    },
    'Pro': {
        name: 'Pro',
        features: {
            accounting: true,
            purchasing: true,
            inventory: true,
            payroll: false,
            assets: true,
            multiWarehouse: true,
            reportsAdvanced: true,
            pos: true
        }
    },
    'Enterprise': {
        name: 'Enterprise',
        features: {
            accounting: true,
            purchasing: true,
            inventory: true,
            payroll: true,
            assets: true,
            multiWarehouse: true,
            reportsAdvanced: true,
            pos: true
        }
    }
};

export function hasFeature(planName: string | undefined, feature: keyof PlanConfig['features']): boolean {
    const plan = PLAN_MAP[planName as PlanType] || PLANS.Starter;
    return plan.features[feature];
}

const PLAN_MAP: Record<string, PlanConfig> = {
    'Starter': PLANS.Starter,
    'Pro': PLANS.Pro,
    'Enterprise': PLANS.Enterprise,
    'starter': PLANS.Starter,
    'pro': PLANS.Pro,
    'enterprise': PLANS.Enterprise
};

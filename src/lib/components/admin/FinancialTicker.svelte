<script lang="ts">
    import { onMount } from 'svelte';
    import { adminService, type FinancialMetrics } from '$lib/services/admin';
    import { Card, CardContent, CardHeader, CardTitle } from '$lib/components/ui/card';
    import { DollarSign, CreditCard, TrendingUp, Users } from 'lucide-svelte';
    import { Skeleton } from '$lib/components/ui/skeleton';

    let metrics = $state<FinancialMetrics | null>(null);
    let loading = $state(true);

    onMount(async () => {
        try {
            metrics = await adminService.getFinancialMetrics();
        } catch (e) {
            console.error(e);
        } finally {
            loading = false;
        }
    });

    const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
</script>

<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
    <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Monthly Revenue (MRR)</CardTitle>
            <DollarSign class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            {#if loading}
                <Skeleton class="h-8 w-[100px]" />
            {:else}
                <div class="text-2xl font-bold">{formatCurrency(metrics?.mrr || 0)}</div>
                <p class="text-xs text-muted-foreground">Estimated recurring</p>
            {/if}
        </CardContent>
    </Card>

    <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Annual Run Rate (ARR)</CardTitle>
            <TrendingUp class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            {#if loading}
                <Skeleton class="h-8 w-[100px]" />
            {:else}
                <div class="text-2xl font-bold">{formatCurrency(metrics?.arr || 0)}</div>
                <p class="text-xs text-muted-foreground">Based on current MRR</p>
            {/if}
        </CardContent>
    </Card>

    <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Active Paid Subs</CardTitle>
            <CreditCard class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            {#if loading}
                <Skeleton class="h-8 w-[50px]" />
            {:else}
                <div class="text-2xl font-bold">{metrics?.active_paid_subscriptions || 0}</div>
                <p class="text-xs text-muted-foreground">Companies on paid plans</p>
            {/if}
        </CardContent>
    </Card>

    <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Avg Revenue/User (ARPU)</CardTitle>
            <Users class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            {#if loading}
                <Skeleton class="h-8 w-[80px]" />
            {:else}
                <div class="text-2xl font-bold">{formatCurrency(metrics?.arpu || 0)}</div>
                <p class="text-xs text-muted-foreground">Per paid account</p>
            {/if}
        </CardContent>
    </Card>
</div>

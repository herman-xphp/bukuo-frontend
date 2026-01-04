<script lang="ts">
	import { authState } from '$lib/stores/auth.svelte';
    import { goto } from '$app/navigation';
	import { hasFeature } from '$lib/config/plans';
	import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '$lib/components/ui/card';
    import { reportsService } from '$lib/services/reports';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Loader2, TrendingUp, TrendingDown, Users, FileText, ArrowUpRight, ArrowDownRight } from 'lucide-svelte';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import type { DashboardStats } from '$lib/types';
    import SalesTrendChart from '$lib/components/charts/SalesTrendChart.svelte';
    import ExpenseBreakdownChart from '$lib/components/charts/ExpenseBreakdownChart.svelte';
    import CashFlowChart from '$lib/components/charts/CashFlowChart.svelte';

    let stats: DashboardStats | null = $state(null);
    let loading = $state(true);
    let error = $state('');

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

    onMount(() => {
        if (authState.user?.role === 'CASHIER') {
            goto('/pos');
            return;
        }

        refreshData();

        const interval = setInterval(refreshData, 60000); // Refresh every minute
        return () => clearInterval(interval);
    });

    async function refreshData() {
        try {
            const res = await reportsService.dashboard();
            stats = res.data;
        } catch (err: any) {
            console.error(err);
            error = err.message || 'Failed to load dashboard data';
        } finally {
            loading = false;
        }
    }

    function getStatusVariant(status: string) {
        switch (status) {
            case 'POSTED': return 'default'; // primary/black
            case 'APPROVED': return 'secondary'; // gray
            case 'PENDING_APPROVAL': return 'secondary'; // yellow/orange
            case 'DRAFT': return 'outline';
            case 'REJECTED': return 'destructive'; // red
            default: return 'outline';
        }
    }
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight">Dashboard</h2>
			<div class="flex items-center gap-2">
                 <p class="text-muted-foreground">Welcome back, {authState.user?.name}</p>
                 <span class="inline-flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                 <span class="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Real-time Data Active</span>
            </div>
		</div>
        <Button variant="outline" size="sm" onclick={refreshData} disabled={loading} class="gap-2 rounded-xl">
            <Loader2 class="h-4 w-4 {loading ? 'animate-spin' : ''}" />
            Refresh
        </Button>
	</div>

    {#if loading}
        <div class="flex justify-center py-12">
            <Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    {:else if error}
        <div class="bg-destructive/15 text-destructive rounded-md p-4 text-center">
            {error}
        </div>
    {:else if stats}
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <!-- Total Revenue -->
            <Card>
                <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle class="text-sm font-medium">Total Revenue</CardTitle>
                    <TrendingUp class="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold">{currencyFormatter.format(stats.total_revenue)}</div>
                    <div class="flex items-center gap-1 mt-1">
                        <span class={stats.revenue_growth >= 0 ? "text-green-600 font-bold text-xs" : "text-red-600 font-bold text-xs"}>
                             {stats.revenue_growth >= 0 ? '+' : ''}{stats.revenue_growth.toFixed(1)}%
                        </span>
                        <span class="text-muted-foreground text-xs text-nowrap">vs bulan lalu</span>
                    </div>
                </CardContent>
            </Card>

            <!-- Total Expenses -->
            <Card>
                <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle class="text-sm font-medium">Total Expenses</CardTitle>
                    <TrendingDown class="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold">{currencyFormatter.format(stats.total_expenses)}</div>
                    <div class="flex items-center gap-1 mt-1">
                         <span class="text-muted-foreground text-xs text-nowrap">Pengeluaran operasional bulan ini</span>
                    </div>
                </CardContent>
            </Card>

            <!-- Net Income -->
            <Card>
                <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle class="text-sm font-medium">Net Income</CardTitle>
                    {#if stats.net_income >= 0}
                         <ArrowUpRight class="h-4 w-4 text-green-500" />
                    {:else}
                         <ArrowDownRight class="h-4 w-4 text-red-500" />
                    {/if}
                </CardHeader>
                 <CardContent>
                    <div class="text-2xl font-bold {stats.net_income >= 0 ? 'text-green-600' : 'text-red-600'}">
                        {currencyFormatter.format(stats.net_income)}
                    </div>
                    <p class="text-muted-foreground text-xs">This month</p>
                </CardContent>
            </Card>

            <!-- Active Accounts -->
            <Card>
                <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle class="text-sm font-medium">Active Accounts</CardTitle>
                    <Users class="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold">{stats.active_accounts}</div>
                    <div class="flex items-center gap-1 mt-1">
                        {#if stats.active_account_growth > 0}
                            <span class="text-green-600 font-bold text-xs">+{stats.active_account_growth}</span>
                            <span class="text-muted-foreground text-xs text-nowrap">akun baru bulan ini</span>
                        {:else}
                            <span class="text-muted-foreground text-xs text-nowrap">Total akun aktif</span>
                        {/if}
                    </div>
                </CardContent>
            </Card>
        </div>

        <!-- Charts Section -->
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card class="col-span-4">
                <CardHeader>
                    <CardTitle>Sales Trend</CardTitle>
                </CardHeader>
                <CardContent>
                    <SalesTrendChart data={stats.sales_trend || []} />
                </CardContent>
            </Card>

             {#if hasFeature(authState.company?.plan, 'reportsAdvanced')}
             <Card class="col-span-3">
                <CardHeader>
                    <CardTitle>Expense Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                    <ExpenseBreakdownChart data={stats.expense_breakdown || []} />
                </CardContent>
            </Card>
            {/if}
        </div>

        {#if hasFeature(authState.company?.plan, 'reportsAdvanced')}
        <div class="grid gap-4">
             <Card>
                <CardHeader>
                    <CardTitle>Cash Flow Trend</CardTitle>
                </CardHeader>
                <CardContent>
                    <CashFlowChart data={stats.cash_flow_trend || []} />
                </CardContent>
            </Card>
        </div>
        {/if}

        <!-- Recent Journals -->
        <Card class="col-span-4">
            <CardHeader>
                <CardTitle>Recent Journals</CardTitle>
                <CardDescription>Latest posted journal entries.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Entry #</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {#each stats.recent_journals || [] as journal}
                            <TableRow>
                                <TableCell class="font-medium font-mono">{journal.entry_number || '-'}</TableCell>
                                <TableCell>{dateFormatter.format(new Date(journal.entry_date))}</TableCell>
                                <TableCell>{journal.description}</TableCell>
                                <TableCell>
                                    <Badge variant={getStatusVariant(journal.status || '')}>{journal.status}</Badge>
                                </TableCell>
                            </TableRow>
                        {:else}
                             <TableRow>
                                <TableCell colspan="4" class="text-center py-4 text-muted-foreground">No recent journals found.</TableCell>
                            </TableRow>
                        {/each}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    {/if}
</div>

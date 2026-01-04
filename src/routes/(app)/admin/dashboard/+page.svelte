<script lang="ts">
    import { onMount } from 'svelte';
    import { adminService, type PlatformStats, type GrowthData } from '$lib/services/admin';
    import { Card, CardHeader, CardTitle, CardContent } from '$lib/components/ui/card';
    import { Button } from '$lib/components/ui/button';
    import { Building2, Users, CreditCard, Rocket, Loader2, TrendingUp, Download, AlertTriangle } from 'lucide-svelte';
    import { toast } from 'svelte-sonner';
    import FinancialTicker from '$lib/components/admin/FinancialTicker.svelte';
    import ChurnRiskTable from '$lib/components/admin/ChurnRiskTable.svelte';

    let stats: PlatformStats | null = $state(null);
    let growth: GrowthData | null = $state(null);
    let loading = $state(true);
    let error = $state('');

    onMount(async () => {
        try {
            const [statsRes, growthRes] = await Promise.all([
                adminService.getStats(),
                adminService.getGrowthData()
            ]);
            stats = statsRes;
            growth = growthRes;
        } catch (err: unknown) {
            error = err instanceof Error ? err.message : 'Failed to load data';
        } finally {
            loading = false;
        }
    });

    function exportCSV() {
        if (!stats) return;
        const csv = `Metric,Value
Total Companies,${stats.total_companies}
Active Subscriptions,${stats.total_subscription}
Trial Accounts,${stats.total_trialing}
Total Users,${stats.total_active_users}
Suspended,${stats.total_suspended}`;
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `platform-stats-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Stats exported successfully');
    }

    function getMaxCount(points: {count: number}[]): number {
        return Math.max(...points.map(p => p.count), 1);
    }

    function formatMonth(date: string): string {
        const [year, month] = date.split('-');
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return months[parseInt(month) - 1] + ' ' + year.slice(2);
    }
</script>

<div class="space-y-6">
    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-3xl font-bold tracking-tight">Platform Overview</h1>
            <p class="text-muted-foreground">Monitor the health and growth of the Bukuo ecosystem.</p>
        </div>
        <Button onclick={exportCSV} variant="outline" class="gap-2">
            <Download size={16} />
            Export CSV
        </Button>
    </div>

    {#if loading}
        <div class="flex h-64 items-center justify-center">
            <Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    {:else if error}
        <div class="rounded-md bg-destructive/15 p-4 text-center text-destructive">
            {error}
        </div>
    {:else}
        <!-- Financial Overview (New) -->
        <FinancialTicker />

        <!-- Operational Stats -->
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <Card class="relative overflow-hidden">
                <div class="absolute top-0 right-0 w-16 h-16 bg-blue-500/10 rounded-bl-full"></div>
                <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle class="text-sm font-medium">Total Companies</CardTitle>
                    <Building2 class="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold">{stats?.total_companies ?? 0}</div>
                    <p class="text-xs text-muted-foreground mt-1">Registered entities</p>
                </CardContent>
            </Card>

            <Card class="relative overflow-hidden">
                <div class="absolute top-0 right-0 w-16 h-16 bg-green-500/10 rounded-bl-full"></div>
                <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle class="text-sm font-medium">Active Subscriptions</CardTitle>
                    <CreditCard class="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold">{stats?.total_subscription ?? 0}</div>
                    <p class="text-xs text-muted-foreground mt-1">Paid plans</p>
                </CardContent>
            </Card>

            <Card class="relative overflow-hidden">
                <div class="absolute top-0 right-0 w-16 h-16 bg-purple-500/10 rounded-bl-full"></div>
                <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle class="text-sm font-medium">Trial Accounts</CardTitle>
                    <Rocket class="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold">{stats?.total_trialing ?? 0}</div>
                    <p class="text-xs text-muted-foreground mt-1">Potential conversion</p>
                </CardContent>
            </Card>

            <Card class="relative overflow-hidden">
                <div class="absolute top-0 right-0 w-16 h-16 bg-orange-500/10 rounded-bl-full"></div>
                <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle class="text-sm font-medium">Total Users</CardTitle>
                    <Users class="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold">{stats?.total_active_users ?? 0}</div>
                    <p class="text-xs text-muted-foreground mt-1">Active accounts</p>
                </CardContent>
            </Card>

            <Card class="relative overflow-hidden">
                <div class="absolute top-0 right-0 w-16 h-16 bg-red-500/10 rounded-bl-full"></div>
                <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle class="text-sm font-medium">Suspended</CardTitle>
                    <AlertTriangle class="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold">{stats?.total_suspended ?? 0}</div>
                    <p class="text-xs text-muted-foreground mt-1">Frozen accounts</p>
                </CardContent>
            </Card>
        </div>

        <!-- Charts Row -->
        <div class="grid gap-4 md:grid-cols-2">
            <!-- Company Growth Chart -->
            <Card>
                <CardHeader class="flex flex-row items-center justify-between">
                    <CardTitle class="flex items-center gap-2">
                        <TrendingUp size={18} class="text-blue-500" />
                        Company Growth
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {#if growth?.companies}
                        <div class="h-48 flex items-end justify-between gap-2">
                            {#each growth.companies as point}
                                {@const maxVal = getMaxCount(growth.companies)}
                                {@const height = (point.count / maxVal) * 100}
                                <div class="flex-1 flex flex-col items-center gap-2">
                                    <span class="text-xs font-bold">{point.count}</span>
                                    <div 
                                        class="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all duration-500 min-h-[4px]"
                                        style="height: {height}%"
                                    ></div>
                                    <span class="text-[10px] text-muted-foreground">{formatMonth(point.date)}</span>
                                </div>
                            {/each}
                        </div>
                    {:else}
                        <div class="h-48 flex items-center justify-center text-muted-foreground">
                            No data available
                        </div>
                    {/if}
                </CardContent>
            </Card>

            <!-- User Growth Chart -->
            <Card>
                <CardHeader class="flex flex-row items-center justify-between">
                    <CardTitle class="flex items-center gap-2">
                        <Users size={18} class="text-green-500" />
                        User Growth
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {#if growth?.users}
                        <div class="h-48 flex items-end justify-between gap-2">
                            {#each growth.users as point}
                                {@const maxVal = getMaxCount(growth.users)}
                                {@const height = (point.count / maxVal) * 100}
                                <div class="flex-1 flex flex-col items-center gap-2">
                                    <span class="text-xs font-bold">{point.count}</span>
                                    <div 
                                        class="w-full bg-gradient-to-t from-green-500 to-green-400 rounded-t transition-all duration-500 min-h-[4px]"
                                        style="height: {height}%"
                                    ></div>
                                    <span class="text-[10px] text-muted-foreground">{formatMonth(point.date)}</span>
                                </div>
                            {/each}
                        </div>
                    {:else}
                        <div class="h-48 flex items-center justify-center text-muted-foreground">
                            No data available
                        </div>
                    {/if}
                </CardContent>
            </Card>
        </div>

        <!-- Plan Distribution & System Status -->
        <div class="grid gap-4 md:grid-cols-7">
            <Card class="col-span-4">
                <CardHeader>
                    <CardTitle>Plan Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                    {#if growth?.plans && Object.keys(growth.plans).length > 0}
                        <div class="space-y-4">
                            {#each Object.entries(growth.plans) as [plan, count]}
                                {@const total = Object.values(growth?.plans || {}).reduce((a, b) => a + b, 1)}
                                {@const percentage = Math.round((count / total) * 100)}
                                <div class="space-y-2">
                                    <div class="flex justify-between text-sm">
                                        <span class="font-medium">{plan}</span>
                                        <span class="text-muted-foreground">{count} ({percentage}%)</span>
                                    </div>
                                    <div class="h-2 bg-muted rounded-full overflow-hidden">
                                        <div 
                                            class="h-full rounded-full transition-all duration-500"
                                            class:bg-purple-500={plan === 'Enterprise'}
                                            class:bg-blue-500={plan === 'Pro'}
                                            class:bg-gray-400={plan === 'Starter'}
                                            style="width: {percentage}%"
                                        ></div>
                                    </div>
                                </div>
                            {/each}
                        </div>
                    {:else}
                        <div class="h-32 flex items-center justify-center text-muted-foreground">
                            No plan data available
                        </div>
                    {/if}
                </CardContent>
            </Card>

            <Card class="col-span-3">
                <CardHeader>
                    <CardTitle>System Status</CardTitle>
                </CardHeader>
                <CardContent class="space-y-4">
                    <div class="flex items-center justify-between">
                        <span class="text-sm font-medium">API Server</span>
                        <span class="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold ring-1 ring-inset ring-green-600/20">OPERATIONAL</span>
                    </div>
                    <div class="flex items-center justify-between">
                        <span class="text-sm font-medium">Database Cluster</span>
                        <span class="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold ring-1 ring-inset ring-green-600/20">HEALTHY</span>
                    </div>
                    <div class="flex items-center justify-between">
                        <span class="text-sm font-medium">Last Updated</span>
                        <span class="text-xs font-mono text-muted-foreground">{new Date().toLocaleTimeString()}</span>
                    </div>
                </CardContent>
            </Card>
        </div>

        <!-- Churn Risk (New) -->
        <ChurnRiskTable />
    {/if}
</div>

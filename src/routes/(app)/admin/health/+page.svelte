<script lang="ts">
    import { adminService, type SystemHealth } from '$lib/services/admin';
    import { onMount } from 'svelte';
    import { Card, CardContent, CardHeader, CardTitle } from '$lib/components/ui/card';
    import { Badge } from '$lib/components/ui/badge';
    import { Activity, Cpu, HardDrive, Server, Zap, Clock, Loader2 } from 'lucide-svelte';

    let loading = $state(true);
    let health: SystemHealth | null = $state(null);

    async function loadHealth() {
        loading = true;
        try {
            health = await adminService.getSystemHealth();
        } catch (e) {
            console.error('Failed to load system health', e);
        } finally {
            loading = false;
        }
    }

    onMount(loadHealth);

    function formatBytes(bytes: number): string {
        const units = ['B', 'KB', 'MB', 'GB'];
        let unitIndex = 0;
        let size = bytes;
        while (size >= 1024 && unitIndex < units.length - 1) {
            size /= 1024;
            unitIndex++;
        }
        return `${size.toFixed(2)} ${units[unitIndex]}`;
    }
</script>

<div class="space-y-6">
    <div>
        <h2 class="text-3xl font-bold tracking-tight">System Health</h2>
        <p class="text-muted-foreground">Real-time server monitoring</p>
    </div>

    {#if loading}
        <div class="flex items-center justify-center py-24">
            <Loader2 class="animate-spin" size={48} />
        </div>
    {:else if health}
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card class="relative overflow-hidden">
                <div class="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-bl-full"></div>
                <CardHeader class="flex flex-row items-center justify-between pb-2">
                    <CardTitle class="text-sm font-medium">Status</CardTitle>
                    <Activity size={20} class="text-green-500" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold capitalize flex items-center gap-2">
                        <Badge class="bg-green-100 text-green-700 px-3 py-1 text-base">{health.status}</Badge>
                    </div>
                    <p class="text-xs text-muted-foreground mt-2">All systems operational</p>
                </CardContent>
            </Card>

            <Card class="relative overflow-hidden">
                <div class="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-bl-full"></div>
                <CardHeader class="flex flex-row items-center justify-between pb-2">
                    <CardTitle class="text-sm font-medium">Go Version</CardTitle>
                    <Server size={20} class="text-blue-500" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold">{health.go_version}</div>
                    <p class="text-xs text-muted-foreground mt-2">Runtime version</p>
                </CardContent>
            </Card>

            <Card class="relative overflow-hidden">
                <div class="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-bl-full"></div>
                <CardHeader class="flex flex-row items-center justify-between pb-2">
                    <CardTitle class="text-sm font-medium">Goroutines</CardTitle>
                    <Zap size={20} class="text-purple-500" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold">{health.num_goroutines}</div>
                    <p class="text-xs text-muted-foreground mt-2">Active concurrent processes</p>
                </CardContent>
            </Card>

            <Card class="relative overflow-hidden">
                <div class="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-bl-full"></div>
                <CardHeader class="flex flex-row items-center justify-between pb-2">
                    <CardTitle class="text-sm font-medium">CPU Cores</CardTitle>
                    <Cpu size={20} class="text-amber-500" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold">{health.num_cpu}</div>
                    <p class="text-xs text-muted-foreground mt-2">Available processors</p>
                </CardContent>
            </Card>

            <Card class="relative overflow-hidden">
                <div class="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-bl-full"></div>
                <CardHeader class="flex flex-row items-center justify-between pb-2">
                    <CardTitle class="text-sm font-medium">Memory Usage</CardTitle>
                    <HardDrive size={20} class="text-rose-500" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold">{formatBytes(health.memory_alloc_bytes)}</div>
                    <p class="text-xs text-muted-foreground mt-2">Allocated heap memory</p>
                </CardContent>
            </Card>

            <Card class="relative overflow-hidden">
                <div class="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-bl-full"></div>
                <CardHeader class="flex flex-row items-center justify-between pb-2">
                    <CardTitle class="text-sm font-medium">Last Check</CardTitle>
                    <Clock size={20} class="text-cyan-500" />
                </CardHeader>
                <CardContent>
                    <div class="text-2xl font-bold">{new Date(health.timestamp).toLocaleTimeString()}</div>
                    <p class="text-xs text-muted-foreground mt-2">{new Date(health.timestamp).toLocaleDateString()}</p>
                </CardContent>
            </Card>
        </div>
    {:else}
        <Card>
            <CardContent class="py-12 text-center text-muted-foreground">
                <Server size={48} class="mx-auto mb-4 opacity-20" />
                <p>Unable to fetch system health</p>
            </CardContent>
        </Card>
    {/if}
</div>

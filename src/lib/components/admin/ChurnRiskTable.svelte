<script lang="ts">
    import { onMount } from 'svelte';
    import { adminService, type ChurnMetrics } from '$lib/services/admin';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { AlertTriangle, TrendingDown } from 'lucide-svelte';
    import { Skeleton } from '$lib/components/ui/skeleton';

    let metrics = $state<ChurnMetrics | null>(null);
    let loading = $state(true);

    onMount(async () => {
        try {
            metrics = await adminService.getChurnMetrics();
        } catch (e) {
            console.error(e);
        } finally {
            loading = false;
        }
    });
</script>

<Card>
    <CardHeader>
        <div class="flex items-center justify-between">
            <div class="space-y-1">
                <CardTitle class="flex items-center gap-2">
                    <TrendingDown class="h-5 w-5 text-red-500" />
                    Churn Risk (High Priority)
                </CardTitle>
                <CardDescription>
                    Companies showing signs of disengagement or failed activation.
                </CardDescription>
            </div>
            {#if metrics?.at_risk_count}
                <Badge variant="destructive" class="text-sm px-2 py-1">
                    {metrics.at_risk_count} At Risk
                </Badge>
            {/if}
        </div>
    </CardHeader>
    <CardContent>
        {#if loading}
            <div class="space-y-2">
                <Skeleton class="h-10 w-full" />
                <Skeleton class="h-10 w-full" />
                <Skeleton class="h-10 w-full" />
            </div>
        {:else if metrics?.at_risk_list.length}
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Company</TableHead>
                        <TableHead>Plan</TableHead>
                        <TableHead>Risk Factor</TableHead>
                        <TableHead class="text-right">Last Login</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#each metrics.at_risk_list as item}
                        <TableRow>
                            <TableRow>
                                <TableCell class="font-medium">
                                    <div class="flex items-center gap-2">
                                        <AlertTriangle class="h-4 w-4 text-orange-500" />
                                        {item.name}
                                    </div>
                                    <div class="text-xs text-muted-foreground ml-6">ID: {item.id.slice(0, 8)}...</div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline">{item.plan || 'No Plan'}</Badge>
                                </TableCell>
                                <TableCell>
                                    <span class="text-red-600 font-medium text-xs bg-red-50 px-2 py-1 rounded-full">
                                        {item.reason}
                                    </span>
                                </TableCell>
                                <TableCell class="text-right text-muted-foreground text-sm">
                                    {item.last_login ? new Date(item.last_login).toLocaleDateString() : 'Never'}
                                </TableCell>
                            </TableRow>
                        </TableRow>
                    {/each}
                </TableBody>
            </Table>
        {:else}
            <div class="text-center py-8 text-muted-foreground">
                <p>No high-risk companies found. Good job! 🚀</p>
            </div>
        {/if}
    </CardContent>
</Card>

<script lang="ts">
    import { adminService, type PaginatedLogs } from '$lib/services/admin';
    import { onMount } from 'svelte';
    import { Card, CardContent, CardHeader, CardTitle } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Button } from '$lib/components/ui/button';
    import { Badge } from '$lib/components/ui/badge';
    import { Activity, ChevronLeft, ChevronRight, Loader2 } from 'lucide-svelte';

    let loading = $state(true);
    let data: PaginatedLogs | null = $state(null);
    let page = $state(1);
    const pageSize = 30;

    async function loadLogs() {
        loading = true;
        try {
            data = await adminService.listLogs(pageSize, (page - 1) * pageSize);
        } catch (e) {
            console.error('Failed to load logs', e);
        } finally {
            loading = false;
        }
    }

    onMount(loadLogs);

    function nextPage() {
        if (data && page * pageSize < data.total) {
            page++;
            loadLogs();
        }
    }

    function prevPage() {
        if (page > 1) {
            page--;
            loadLogs();
        }
    }

    function getActionBadge(action: string) {
        switch (action) {
            case 'CREATE': return 'bg-green-100 text-green-700';
            case 'UPDATE': return 'bg-blue-100 text-blue-700';
            case 'DELETE': return 'bg-red-100 text-red-700';
            case 'LOGIN': return 'bg-purple-100 text-purple-700';
            case 'LOGOUT': return 'bg-slate-100 text-slate-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    }
</script>

<div class="space-y-6">
    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Activity Logs</h2>
            <p class="text-muted-foreground">Platform-wide audit trail</p>
        </div>
        <div class="flex items-center gap-2 text-muted-foreground">
            <Activity size={20} />
            <span class="font-medium">{data?.total ?? 0} events</span>
        </div>
    </div>

    <Card>
        <CardContent class="pt-6">
            {#if loading}
                <div class="flex items-center justify-center py-12">
                    <Loader2 class="animate-spin" size={32} />
                </div>
            {:else if data?.items?.length}
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Time</TableHead>
                            <TableHead>User</TableHead>
                            <TableHead>Action</TableHead>
                            <TableHead>Entity</TableHead>
                            <TableHead>Description</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {#each data.items as log}
                            <TableRow>
                                <TableCell class="text-muted-foreground text-sm whitespace-nowrap">
                                    {new Date(log.created_at).toLocaleString()}
                                </TableCell>
                                <TableCell class="font-medium">{log.user_email}</TableCell>
                                <TableCell>
                                    <Badge class={getActionBadge(log.action)}>{log.action}</Badge>
                                </TableCell>
                                <TableCell class="uppercase text-xs text-muted-foreground">{log.entity_type}</TableCell>
                                <TableCell class="max-w-xs truncate">{log.description}</TableCell>
                            </TableRow>
                        {/each}
                    </TableBody>
                </Table>

                <div class="flex items-center justify-between mt-4 pt-4 border-t">
                    <span class="text-sm text-muted-foreground">
                        Showing {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, data.total)} of {data.total}
                    </span>
                    <div class="flex items-center gap-2">
                        <Button variant="outline" size="sm" onclick={prevPage} disabled={page === 1}>
                            <ChevronLeft size={16} /> Prev
                        </Button>
                        <Button variant="outline" size="sm" onclick={nextPage} disabled={page * pageSize >= data.total}>
                            Next <ChevronRight size={16} />
                        </Button>
                    </div>
                </div>
            {:else}
                <div class="text-center py-12 text-muted-foreground">
                    <Activity size={48} class="mx-auto mb-4 opacity-20" />
                    <p>No activity logs found</p>
                </div>
            {/if}
        </CardContent>
    </Card>
</div>

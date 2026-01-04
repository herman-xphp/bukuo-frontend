<script lang="ts">
    import { page } from '$app/stores';
    import { inventoryService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardHeader, CardTitle, CardContent } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, ArrowLeft } from 'lucide-svelte';
    import { toast } from 'svelte-sonner';

    const id = $page.params.id;
    let opname: any = $state(null);
    let loading = $state(true);

    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

    onMount(async () => {
        try {
            const res = await inventoryService.getOpname(id);
            opname = res.data;
        } catch (err: any) {
            console.error(err);
            toast.error('Failed to load opname details');
        } finally {
            loading = false;
        }
    });

    function getStatusVariant(status: string) {
        switch (status) {
            case 'COMPLETED': return 'default';
            case 'DRAFT': return 'outline';
            case 'CANCELLED': return 'destructive';
            default: return 'outline';
        }
    }
</script>

<div class="space-y-6">
    <div class="flex items-center gap-4">
        <Button variant="outline" size="icon" href="/inventory/opnames">
            <ArrowLeft size={16} />
        </Button>
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Stock Opname Detail</h2>
            <p class="text-muted-foreground">{opname?.opname_no || 'Loading...'}</p>
        </div>
    </div>

    {#if loading}
        <div class="flex justify-center py-12">
            <Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    {:else if opname}
        <div class="grid gap-6 md:grid-cols-3">
            <Card class="md:col-span-2">
                <CardHeader>
                    <CardTitle>Items</CardTitle>
                </CardHeader>
                <CardContent class="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Product</TableHead>
                                <TableHead class="text-right">System Qty</TableHead>
                                <TableHead class="text-right">Actual Qty</TableHead>
                                <TableHead class="text-right">Difference</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {#each opname.lines || [] as line}
                                <TableRow>
                                    <TableCell>{line.product?.name || 'Unknown'}</TableCell>
                                    <TableCell class="text-right">{line.system_qty}</TableCell>
                                    <TableCell class="text-right">{line.actual_qty}</TableCell>
                                    <TableCell class="text-right font-medium {line.adjustment_qty < 0 ? 'text-red-600' : 'text-green-600'}">
                                        {line.adjustment_qty > 0 ? '+' : ''}{line.adjustment_qty}
                                    </TableCell>
                                </TableRow>
                            {/each}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <div class="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Information</CardTitle>
                    </CardHeader>
                    <CardContent class="space-y-4">
                        <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Status</span>
                            <Badge variant={getStatusVariant(opname.status)}>{opname.status}</Badge>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Date</span>
                            <span>{dateFormatter.format(new Date(opname.opname_date))}</span>
                        </div>
                         <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Warehouse</span>
                            <span>{opname.warehouse?.name || '-'}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    {/if}
</div>

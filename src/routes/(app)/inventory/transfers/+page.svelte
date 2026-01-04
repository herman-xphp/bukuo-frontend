<script lang="ts">
    import { inventoryService } from '$lib/services/modules';
    import type { StockTransfer } from '$lib/types';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardContent } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, Plus, Search, Eye, ArrowRight } from 'lucide-svelte';
    import { Input } from '$lib/components/ui/input';

    let transfers: StockTransfer[] = $state([]);
    let loading = $state(true);
    let searchQuery = $state('');

    onMount(async () => {
         await loadTransfers();
    });

    async function loadTransfers() {
        loading = true;
        try {
            const res = await inventoryService.listTransfers();
            if (res.data && Array.isArray(res.data)) {
                 transfers = res.data;
            } else {
                 transfers = [];
            }
        } catch (err) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

    const filteredTransfers = $derived(transfers.filter(t => 
        t.transfer_no.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (t.notes && t.notes.toLowerCase().includes(searchQuery.toLowerCase()))
    ));

    function getStatusVariant(status: string) {
        switch (status) {
            case 'APPROVED': return 'default';
            case 'DRAFT': return 'outline';
            case 'REJECTED': return 'destructive';
            default: return 'secondary';
        }
    }
    function formatDate(dateString: string) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '-';
        try {
            return dateFormatter.format(date);
        } catch (e) {
            return '-';
        }
    }
</script>

<div class="space-y-6">
    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Stock Transfers</h2>
            <p class="text-muted-foreground">Move inventory between warehouses</p>
        </div>
        <Button href="/inventory/transfers/create" class="gap-2">
            <Plus size={16} /> New Transfer
        </Button>
    </div>

    <div class="relative max-w-sm">
         <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
         <Input type="search" placeholder="Search transfers..." class="pl-8" bind:value={searchQuery} />
    </div>

    <Card>
        <CardContent class="p-0">
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Transfer #</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>From</TableHead>
                        <TableHead></TableHead>
                        <TableHead>To</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead class="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if loading}
                        <TableRow>
                             <TableCell colspan="7" class="h-24 text-center">
                                <Loader2 class="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                            </TableCell>
                        </TableRow>
                    {:else if filteredTransfers.length === 0}
                         <TableRow>
                            <TableCell colspan="7" class="h-24 text-center text-muted-foreground">
                                No transfers found.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each filteredTransfers as transfer}
                            <TableRow>
                                <TableCell class="font-mono font-medium">{transfer.transfer_no}</TableCell>
								<TableCell>{formatDate(transfer.transfer_date)}</TableCell>
                                <TableCell>{transfer.from_warehouse_id} (TODO)</TableCell>
                                <TableCell><ArrowRight size={16} class="text-muted-foreground" /></TableCell>
                                <TableCell>{transfer.to_warehouse_id} (TODO)</TableCell>
                                <TableCell>
                                    <Badge variant={getStatusVariant(transfer.status)}>{transfer.status}</Badge>
                                </TableCell>
                                <TableCell class="text-right">
                                    <Button variant="ghost" size="icon" href={`/inventory/transfers/${transfer.id}`}>
                                        <Eye size={16} />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        {/each}
                    {/if}
                </TableBody>
            </Table>
        </CardContent>
    </Card>
</div>

<script lang="ts">
    import { inventoryService } from '$lib/services/modules';
    import type { StockOpname } from '$lib/types';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardContent } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, Plus, Search, Eye } from 'lucide-svelte';
    import { Input } from '$lib/components/ui/input';

    let opnames: StockOpname[] = $state([]);
    let loading = $state(true);
    let searchQuery = $state('');

    onMount(async () => {
         await loadOpnames();
    });

    async function loadOpnames() {
        loading = true;
        try {
            const res = await inventoryService.listOpnames();
            if (res.data && Array.isArray(res.data)) {
                 opnames = res.data;
            } else {
                 opnames = [];
            }
        } catch (err) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

    const filteredOpnames = $derived(opnames.filter(o => 
        o.opname_no.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (o.notes && o.notes.toLowerCase().includes(searchQuery.toLowerCase()))
    ));

    function getStatusVariant(status: string) {
        switch (status) {
            case 'APPROVED': return 'default';
            case 'DRAFT': return 'outline';
            case 'REJECTED': return 'destructive';
            default: return 'secondary';
        }
    }
</script>

<div class="space-y-6">
    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Stock Opname</h2>
            <p class="text-muted-foreground">Adjust physical inventory counts</p>
        </div>
        <Button href="/inventory/opnames/create" class="gap-2">
            <Plus size={16} /> New Opname
        </Button>
    </div>

    <div class="relative max-w-sm">
         <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
         <Input type="search" placeholder="Search opnames..." class="pl-8" bind:value={searchQuery} />
    </div>

    <Card>
        <CardContent class="p-0">
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Opname #</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Warehouse</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Notes</TableHead>
                        <TableHead class="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if loading}
                        <TableRow>
                             <TableCell colspan="6" class="h-24 text-center">
                                <Loader2 class="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                            </TableCell>
                        </TableRow>
                    {:else if filteredOpnames.length === 0}
                         <TableRow>
                            <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
                                No opnames found.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each filteredOpnames as opname}
                            <TableRow>
                                <TableCell class="font-mono font-medium">{opname.opname_no}</TableCell>
                                <TableCell>{dateFormatter.format(new Date(opname.opname_date))}</TableCell>
                                <TableCell>{opname.warehouse_id} (TODO Name)</TableCell>
                                <TableCell>
                                    <Badge variant={getStatusVariant(opname.status)}>{opname.status}</Badge>
                                </TableCell>
                                <TableCell class="max-w-[200px] truncate">{opname.notes || '-'}</TableCell>
                                <TableCell class="text-right">
                                    <Button variant="ghost" size="icon" href={`/inventory/opnames/${opname.id}`}>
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

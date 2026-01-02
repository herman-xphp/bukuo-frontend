<script lang="ts">
    import { inventoryService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, ArrowUpCircle, ArrowDownCircle, Search, Box } from 'lucide-svelte';

    let stock: any[] = $state([]);
    let loading = $state(true);
    let searchQuery = $state('');

    onMount(loadStock);

    async function loadStock() {
        loading = true;
        try {
            const res = await inventoryService.listStock();
            stock = res.data || [];
        } catch (err: any) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    const filteredStock = $derived(stock.filter(item => 
        item.product_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        item.sku?.toLowerCase().includes(searchQuery.toLowerCase())
    ));
</script>

<div class="space-y-6">
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Inventory</h2>
            <p class="text-muted-foreground">Monitor stock levels across warehouses</p>
        </div>
        <div class="flex gap-2">
            <Button variant="outline" class="gap-2">
                <ArrowDownCircle size={16} class="text-green-600" /> Stock In
            </Button>
            <Button variant="outline" class="gap-2">
                <ArrowUpCircle size={16} class="text-red-600" /> Stock Out
            </Button>
        </div>
    </div>

    <div class="flex gap-4">
        <div class="relative max-w-sm flex-1">
            <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Search by SKU or Product..." class="pl-8" bind:value={searchQuery} />
        </div>
         <Button variant="outline" href="/settings/warehouses">Manage Warehouses</Button>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
        <Card>
            <CardHeader class="pb-2">
                <CardTitle class="text-sm font-medium">Total Items</CardTitle>
            </CardHeader>
            <CardContent>
                <div class="text-2xl font-bold">{stock.reduce((a, b) => a + (b.quantity || 0), 0)}</div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader class="pb-2">
                <CardTitle class="text-sm font-medium">Low Stock Items</CardTitle>
            </CardHeader>
            <CardContent>
                <div class="text-2xl font-bold text-yellow-600">
                    {stock.filter(i => (i.quantity || 0) < 10).length}
                </div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader class="pb-2">
                 <CardTitle class="text-sm font-medium">Out of Stock</CardTitle>
            </CardHeader>
            <CardContent>
                <div class="text-2xl font-bold text-red-600">
                     {stock.filter(i => (i.quantity || 0) <= 0).length}
                </div>
            </CardContent>
        </Card>
    </div>

    <Card>
        <CardContent class="p-0">
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Warehouse</TableHead>
                        <TableHead class="text-right">Quantity</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if loading}
                        <TableRow>
                            <TableCell colspan="4" class="h-24 text-center">
                                <Loader2 class="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                            </TableCell>
                        </TableRow>
                    {:else if filteredStock.length === 0}
                         <TableRow>
                            <TableCell colspan="4" class="h-24 text-center text-muted-foreground">
                                No stock items found.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each filteredStock as item}
                            <TableRow>
                                <TableCell>
                                    <div class="flex flex-col">
                                        <span class="font-medium">{item.product_name}</span>
                                        <span class="text-xs text-muted-foreground">{item.sku}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{item.warehouse_name || 'Main Warehouse'}</TableCell>
                                <TableCell class="text-right font-mono font-bold">{item.quantity}</TableCell>
                                <TableCell>
                                    {#if (item.quantity || 0) <= 0}
                                        <Badge variant="destructive">Out of Stock</Badge>
                                    {:else if (item.quantity || 0) < 10}
                                        <Badge variant="outline" class="text-yellow-600 border-yellow-600">Low Stock</Badge>
                                    {:else}
                                        <Badge variant="outline" class="text-green-600 border-green-600">In Stock</Badge>
                                    {/if}
                                </TableCell>
                            </TableRow>
                        {/each}
                    {/if}
                </TableBody>
            </Table>
        </CardContent>
    </Card>
</div>

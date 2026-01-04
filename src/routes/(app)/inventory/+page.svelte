<script lang="ts">
    import { inventoryService, commonService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Card, CardContent, CardHeader, CardTitle } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, ArrowUpCircle, ArrowDownCircle, Search } from 'lucide-svelte';
    
    let stock: any[] = $state([]);
    let warehouses: any[] = $state([]);
    let loading = $state(true);
    let searchQuery = $state('');
    let selectedWarehouse = $state('all');
    let selectedStatus = $state('all');

    onMount(async () => {
        await Promise.all([loadStock(), loadWarehouses()]);
    });

    async function loadStock() {
        loading = true;
        try {
            const res = await inventoryService.listStock();
            // Ensure quantity is parsed as float
            stock = (res.data || []).map(item => ({
                ...item,
                quantity: parseFloat(String(item.quantity)) || 0
            }));
        } catch (err: any) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    async function loadWarehouses() {
        try {
            const res = await commonService.warehouses.list();
            warehouses = res.data || [];
        } catch (e) {
            console.error(e);
        }
    }

    const filteredStock = $derived(stock.filter(item => {
        const matchesSearch = item.product_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              item.code?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesWarehouse = selectedWarehouse === 'all' || item.warehouse_id === selectedWarehouse;
        
        let matchesStatus = true;
        if (selectedStatus === 'low') matchesStatus = item.quantity > 0 && item.quantity < 10;
        else if (selectedStatus === 'out') matchesStatus = item.quantity <= 0;
        else if (selectedStatus === 'in') matchesStatus = item.quantity >= 10;

        return matchesSearch && matchesWarehouse && matchesStatus;
    }));

    const totalItems = $derived(filteredStock.reduce((a, b) => a + b.quantity, 0));
    const lowStockCount = $derived(filteredStock.filter(i => i.quantity > 0 && i.quantity < 10).length);
    const outOfStockCount = $derived(filteredStock.filter(i => i.quantity <= 0).length);

    import StockTransactionModal from './StockTransactionModal.svelte';
    let openStockIn = $state(false);
    let openStockOut = $state(false);
</script>

<div class="space-y-6">
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Inventory</h2>
            <p class="text-muted-foreground">Monitor stock levels across warehouses</p>
        </div>
        <div class="flex gap-2">
            <Button variant="outline" class="gap-2" onclick={() => openStockIn = true}>
                <ArrowDownCircle size={16} class="text-green-600" /> Stock In
            </Button>
            <Button variant="outline" class="gap-2" onclick={() => openStockOut = true}>
                <ArrowUpCircle size={16} class="text-red-600" /> Stock Out
            </Button>
        </div>
    </div>

    <!-- Stats Cards and Filters omitted for brevity, logic remains same -->
    <div class="grid gap-4 md:grid-cols-3">
        <Card>
            <CardHeader class="pb-2">
                <CardTitle class="text-sm font-medium">Total Items</CardTitle>
            </CardHeader>
            <CardContent>
                <div class="text-2xl font-bold">{totalItems.toLocaleString('id-ID')}</div>
                <p class="text-xs text-muted-foreground">In selected view</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader class="pb-2">
                <CardTitle class="text-sm font-medium">Low Stock Items</CardTitle>
            </CardHeader>
            <CardContent>
                <div class="text-2xl font-bold text-yellow-600">
                    {lowStockCount}
                </div>
                <p class="text-xs text-muted-foreground">Below 10 units</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader class="pb-2">
                <CardTitle class="text-sm font-medium">Out of Stock</CardTitle>
            </CardHeader>
            <CardContent>
                <div class="text-2xl font-bold text-red-600">
                     {outOfStockCount}
                </div>
                <p class="text-xs text-muted-foreground">Require attention</p>
            </CardContent>
        </Card>
    </div>

    <div class="flex flex-col sm:flex-row gap-4">
        <div class="relative max-w-sm flex-1">
            <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Search by SKU or Product..." class="pl-8" bind:value={searchQuery} />
        </div>
        
        <select 
            bind:value={selectedWarehouse}
            class="h-10 w-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
            <option value="all">All Warehouses</option>
            {#each warehouses as w}
                <option value={w.id}>{w.name}</option>
            {/each}
        </select>

        <select 
            bind:value={selectedStatus}
            class="h-10 w-[150px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
            <option value="all">All Status</option>
            <option value="in">In Stock</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
        </select>

         <Button variant="outline" href="/settings/warehouses">Manage Warehouses</Button>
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
                                No stock items found matching your filters.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each filteredStock as item}
                            <TableRow>
                                <TableCell>
                                    <div class="flex flex-col">
                                        <span class="font-medium">{item.product_name}</span>
                                        <span class="text-xs text-muted-foreground">{item.code}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{item.warehouse_name || 'Main Warehouse'}</TableCell>
                                <TableCell class="text-right font-mono font-bold">{item.quantity.toLocaleString('id-ID')}</TableCell>
                                <TableCell>
                                    {#if item.quantity <= 0}
                                        <Badge variant="destructive">Out of Stock</Badge>
                                    {:else if item.quantity < 10}
                                        <Badge variant="outline" class="text-yellow-600 border-yellow-600 bg-yellow-50">Low Stock</Badge>
                                    {:else}
                                        <Badge variant="outline" class="text-green-600 border-green-600 bg-green-50">In Stock</Badge>
                                    {/if}
                                </TableCell>
                            </TableRow>
                        {/each}
                    {/if}
                </TableBody>
            </Table>
        </CardContent>
    </Card>

    <StockTransactionModal 
        bind:open={openStockIn} 
        type="IN" 
        {warehouses} 
        onSuccess={loadStock} 
    />
    <StockTransactionModal 
        bind:open={openStockOut} 
        type="OUT" 
        {warehouses} 
        onSuccess={loadStock} 
    />
</div>

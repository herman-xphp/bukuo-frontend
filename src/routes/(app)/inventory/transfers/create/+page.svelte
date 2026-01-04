<script lang="ts">
    import { inventoryService, commonService, productsService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Trash2, Plus, ArrowLeft, Loader2, Save, ArrowRight } from 'lucide-svelte';
    import { goto } from '$app/navigation';
    import { toast } from 'svelte-sonner';

    let loading = $state(false);
    let warehouses: any[] = $state([]);
    let products: any[] = $state([]);
    
    // Form State
    let fromWarehouseId = $state('');
    let toWarehouseId = $state('');
    let transferDate = $state(new Date().toISOString().split('T')[0]);
    let notes = $state('');
    let lines = $state<{ productId: string; quantity: number; notes: string }[]>([]);

    // Line Entry State
    let selectedProductId = $state('');
    let quantity = $state(0);
    let availableStock = $state<number | null>(null);
    let checkingStock = $state(false);

    onMount(async () => {
        try {
            const [wRes, pRes] = await Promise.all([
                commonService.warehouses.list(),
                productsService.list({ page: 1, page_size: 1000 })
            ]);
            warehouses = wRes.data || [];
            products = pRes.data || [];
        } catch (err) {
            console.error('Failed to load data', err);
            toast.error('Failed to load initial data');
        }
    });

    // Check availability when FromWarehouse or Product changes
    $effect(() => {
        if (fromWarehouseId && selectedProductId) {
             checkingStock = true;
             (async () => {
                try {
                    // Fetch stock for specific product in warehouse
                    const res = await inventoryService.listStock({ 
                        warehouse_id: fromWarehouseId, 
                        product_id: selectedProductId 
                    });
                    
                    if (res.data && res.data.length > 0) {
                        availableStock = Number(res.data[0].quantity);
                    } else {
                        availableStock = 0;
                    }
                } catch (e) {
                    console.error(e);
                    availableStock = 0;
                } finally {
                    checkingStock = false;
                }
             })();
        } else {
            availableStock = null;
        }
    });

    function addLine() {
        if (!selectedProductId || quantity <= 0) {
            toast.error('Please select a product and enter a valid quantity');
            return;
        }

        if (availableStock !== null && quantity > availableStock) {
            toast.error(`Insufficient stock. Available: ${availableStock}`);
            return;
        }

        const existingIndex = lines.findIndex(l => l.productId === selectedProductId);
        if (existingIndex >= 0) {
            toast.warning('Product already added to list');
            return;
        }

        lines = [...lines, {
            productId: selectedProductId,
            quantity: Number(quantity),
            notes: ''
        }];

        // Reset line input
        selectedProductId = '';
        quantity = 0;
        availableStock = null;
    }

    function removeLine(index: number) {
        lines = lines.filter((_, i) => i !== index);
    }

    async function handleSubmit() {
        if (!fromWarehouseId || !toWarehouseId) {
            toast.error('Please select source and destination warehouses');
            return;
        }
        if (fromWarehouseId === toWarehouseId) {
            toast.error('Source and destination warehouses must be different');
            return;
        }
        if (lines.length === 0) {
            toast.error('Please add at least one product');
            return;
        }

        loading = true;
        try {
            await inventoryService.createTransfer({
                from_warehouse_id: fromWarehouseId,
                to_warehouse_id: toWarehouseId,
                transfer_date: new Date(transferDate).toISOString(),
                notes: notes,
                lines: lines.map(l => ({
                    product_id: l.productId,
                    quantity: l.quantity
                }))
            });
            toast.success('Stock Transfer created successfully');
            goto('/inventory/transfers');
        } catch (err) {
            console.error(err);
            toast.error('Failed to create stock transfer');
        } finally {
            loading = false;
        }
    }

    function getProductName(id: string) {
        return products.find(p => p.id === id)?.name || 'Unknown';
    }
</script>

<div class="space-y-6">
    <div class="flex items-center gap-4">
        <Button variant="outline" size="icon" href="/inventory/transfers">
            <ArrowLeft size={16} />
        </Button>
        <div>
            <h2 class="text-3xl font-bold tracking-tight">New Stock Transfer</h2>
            <p class="text-muted-foreground">Move items between warehouses</p>
        </div>
    </div>

    <div class="grid gap-6 md:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle>Transfer Details</CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-2">
                        <Label htmlFor="fromWarehouse">From Warehouse</Label>
                        <select 
                            id="fromWarehouse" 
                            bind:value={fromWarehouseId}
                            class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value="" disabled>Select Source</option>
                            {#each warehouses as w}
                                <option value={w.id}>{w.name}</option>
                            {/each}
                        </select>
                    </div>
                    <div class="space-y-2">
                        <Label htmlFor="toWarehouse">To Warehouse</Label>
                        <select 
                            id="toWarehouse" 
                            bind:value={toWarehouseId}
                            class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value="" disabled>Select Destination</option>
                            {#each warehouses as w}
                                <option value={w.id} disabled={w.id === fromWarehouseId}>{w.name}</option>
                            {/each}
                        </select>
                    </div>
                </div>

                <div class="space-y-2">
                    <Label htmlFor="date">Transfer Date</Label>
                    <Input type="date" id="date" bind:value={transferDate} />
                </div>

                <div class="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Input id="notes" bind:value={notes} placeholder="Optional notes..." />
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Add Product</CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
                 <div class="space-y-2">
                    <Label htmlFor="product">Product</Label>
                    <select 
                        id="product" 
                        bind:value={selectedProductId}
                        class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <option value="" disabled>Select Product</option>
                        {#each products as p}
                            <option value={p.id}>{p.name} ({p.sku})</option>
                        {/each}
                    </select>
                    {#if fromWarehouseId && selectedProductId}
                         <div class="text-xs text-muted-foreground flex items-center gap-2">
                            Available Stock in Source: 
                            {#if checkingStock}
                                <Loader2 size={12} class="animate-spin" />
                            {:else}
                                <span class={availableStock === 0 ? "text-destructive font-bold" : "font-mono"}>
                                    {availableStock ?? '-'}
                                </span>
                            {/if}
                         </div>
                    {/if}
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-2">
                        <Label htmlFor="qty">Quantity</Label>
                        <Input type="number" id="qty" bind:value={quantity} min="0" />
                    </div>
                </div>

                <Button class="w-full" on:click={addLine} disabled={!selectedProductId || (availableStock !== null && quantity > availableStock)}>
                    <Plus size={16} class="mr-2" /> Add to Transfer
                </Button>
            </CardContent>
        </Card>
    </div>

    <Card>
        <CardHeader>
            <CardTitle>Transfer Items ({lines.length})</CardTitle>
        </CardHeader>
        <CardContent class="p-0">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead class="text-right">Quantity</TableHead>
                        <TableHead class="w-[50px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if lines.length === 0}
                        <TableRow>
                            <TableCell colspan="3" class="h-24 text-center text-muted-foreground">
                                No items added yet.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each lines as line, i}
                            <TableRow>
                                <TableCell>{getProductName(line.productId)}</TableCell>
                                <TableCell class="text-right">{line.quantity}</TableCell>
                                <TableCell>
                                    <Button variant="ghost" size="icon" class="text-destructive" on:click={() => removeLine(i)}>
                                        <Trash2 size={16} />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        {/each}
                    {/if}
                </TableBody>
            </Table>
        </CardContent>
    </Card>

    <div class="flex justify-end gap-4">
        <Button variant="outline" href="/inventory/transfers">Cancel</Button>
        <Button on:click={handleSubmit} disabled={loading || lines.length === 0}>
             {#if loading}
                <Loader2 class="mr-2 h-4 w-4 animate-spin" />
            {:else}
                <Save class="mr-2 h-4 w-4" />
            {/if}
            Create Transfer
        </Button>
    </div>
</div>

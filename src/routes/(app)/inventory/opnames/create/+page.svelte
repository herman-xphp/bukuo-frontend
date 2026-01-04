<script lang="ts">
    import { inventoryService, productsService, commonService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Trash2, Plus, ArrowLeft, Loader2, Save } from 'lucide-svelte';
    import { goto } from '$app/navigation';
    import { toast } from 'svelte-sonner';

    let loading = $state(false);
    let warehouses: any[] = $state([]);
    let products: any[] = $state([]);
    
    // Form State
    let warehouseId = $state('');
    let opnameDate = $state(new Date().toISOString().split('T')[0]);
    let notes = $state('');
    let lines = $state<{ productId: string; actualQty: number; notes: string }[]>([]);

    // Line Entry State
    let selectedProductId = $state('');
    let actualQty = $state(0);
    let lineNotes = $state('');

    onMount(async () => {
        try {
            const [wRes, pRes] = await Promise.all([
                commonService.warehouses.list(),
                productsService.list({ limit: 1000 })
            ]);
            warehouses = wRes.data || [];
            products = pRes.data || [];
        } catch (err) {
            console.error('Failed to load data', err);
            toast.error('Failed to load initial data');
        }
    });

    function addLine() {
        if (!selectedProductId || actualQty < 0) {
            toast.error('Please select a product and enter a valid quantity');
            return;
        }

        const existingIndex = lines.findIndex(l => l.productId === selectedProductId);
        if (existingIndex >= 0) {
            // Update existing? Or just warn? Let's warn for now.
            toast.warning('Product already added to list');
            return;
        }

        lines = [...lines, {
            productId: selectedProductId,
            actualQty: Number(actualQty),
            notes: lineNotes
        }];

        // Reset line input
        selectedProductId = '';
        actualQty = 0;
        lineNotes = '';
    }

    function removeLine(index: number) {
        lines = lines.filter((_, i) => i !== index);
    }

    async function handleSubmit() {
        if (!warehouseId) {
            toast.error('Please select a warehouse');
            return;
        }
        if (lines.length === 0) {
            toast.error('Please add at least one product');
            return;
        }

        loading = true;
        try {
            await inventoryService.createOpname({
                warehouse_id: warehouseId,
                opname_date: new Date(opnameDate).toISOString(),
                notes: notes,
                lines: lines.map(l => ({
                    product_id: l.productId,
                    actual_qty: l.actualQty,
                    notes: l.notes
                }))
            });
            toast.success('Stock Opname created successfully');
            goto('/inventory/opnames');
        } catch (err) {
            console.error(err);
            toast.error('Failed to create stock opname');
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
        <Button variant="outline" size="icon" href="/inventory/opnames">
            <ArrowLeft size={16} />
        </Button>
        <div>
            <h2 class="text-3xl font-bold tracking-tight">New Stock Opname</h2>
            <p class="text-muted-foreground">Isolate and count physical inventory</p>
        </div>
    </div>

    <div class="grid gap-6 md:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle>Opname Details</CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
                <div class="space-y-2">
                    <Label htmlFor="warehouse">Warehouse</Label>
                    <select 
                        id="warehouse" 
                        bind:value={warehouseId}
                        class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <option value="" disabled>Select Warehouse</option>
                        {#each warehouses as w}
                            <option value={w.id}>{w.name}</option>
                        {/each}
                    </select>
                </div>

                <div class="space-y-2">
                    <Label htmlFor="date">Opname Date</Label>
                    <Input type="date" id="date" bind:value={opnameDate} />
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
                <CardDescription>Select product and enter actual physical quantity</CardDescription>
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
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-2">
                        <Label htmlFor="qty">Actual Quantity</Label>
                        <Input type="number" id="qty" bind:value={actualQty} min="0" />
                    </div>
                </div>

                <Button class="w-full" on:click={addLine} disabled={!selectedProductId}>
                    <Plus size={16} class="mr-2" /> Add to List
                </Button>
            </CardContent>
        </Card>
    </div>

    <Card>
        <CardHeader>
            <CardTitle>Opname Items ({lines.length})</CardTitle>
        </CardHeader>
        <CardContent class="p-0">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead class="text-right">Actual Qty</TableHead>
                        <TableHead>Notes</TableHead>
                        <TableHead class="w-[50px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if lines.length === 0}
                        <TableRow>
                            <TableCell colspan="4" class="h-24 text-center text-muted-foreground">
                                No items added yet.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each lines as line, i}
                            <TableRow>
                                <TableCell>{getProductName(line.productId)}</TableCell>
                                <TableCell class="text-right">{line.actualQty}</TableCell>
                                <TableCell>{line.notes || '-'}</TableCell>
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
        <Button variant="outline" href="/inventory/opnames">Cancel</Button>
        <Button on:click={handleSubmit} disabled={loading || lines.length === 0}>
            {#if loading}
                <Loader2 class="mr-2 h-4 w-4 animate-spin" />
            {:else}
                <Save class="mr-2 h-4 w-4" />
            {/if}
            Create Stock Opname
        </Button>
    </div>
</div>

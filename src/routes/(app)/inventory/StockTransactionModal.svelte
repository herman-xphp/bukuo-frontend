<script lang="ts">
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
    import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '$lib/components/ui/dialog';
    import { Loader2 } from 'lucide-svelte';
    import { inventoryService, productsService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { toast } from 'svelte-sonner';

    let { open = $bindable(false), type = 'IN', warehouses = [], onSuccess } = $props();

    let loading = $state(false);
    let products: any[] = $state([]);
    let form = $state({
        product_id: '',
        warehouse_id: '',
        quantity: 1,
        notes: '',
        // For Stock In only
        unit_cost: 0 
    });

    onMount(async () => {
        try {
            const res = await productsService.list({ page: 1, page_size: 1000 });
            // Handle paginated response structure { items: [], ... }
            const data: any = res.data;
            products = Array.isArray(data) ? data : (data?.items || []);
        } catch (e) {
            console.error(e);
        }
    });

    $effect(() => {
        if (warehouses.length > 0 && !form.warehouse_id) {
            form.warehouse_id = warehouses[0].id; // Default to first warehouse
        }
    });

    $effect(() => {
        if (type === 'IN' && form.product_id) {
            const product = products.find(p => p.id === form.product_id);
            if (product) {
                form.unit_cost = parseFloat(product.purchase_price) || 0;
            }
        }
    });

    async function handleSubmit() {
        if (!form.product_id || !form.warehouse_id || form.quantity <= 0) {
            toast.error('Please fill in all required fields');
            return;
        }

        loading = true;
        try {
            const payload = {
                transaction_no: `TRX-${Date.now()}`,
                product_id: form.product_id,
                warehouse_id: form.warehouse_id,
                quantity: form.quantity.toString(),
                notes: form.notes,
                ...(type === 'IN' ? { unit_cost: form.unit_cost.toString() } : {})
            };

            if (type === 'IN') {
                await inventoryService.stockIn(payload);
            } else {
                await inventoryService.stockOut(payload);
            }

            toast.success(`Stock ${type === 'IN' ? 'In' : 'Out'} successful`);
            open = false;
            // Reset form
            form = { ...form, quantity: 1, notes: '' };
            if (onSuccess) onSuccess();
        } catch (e: any) {
            console.error(e);
            toast.error(e.message || 'Failed to submit transaction');
        } finally {
            loading = false;
        }
    }
</script>

<Dialog bind:open>
    <DialogContent class="sm:max-w-[425px]">
        <DialogHeader>
            <DialogTitle>{type === 'IN' ? 'Stock In (Barang Masuk)' : 'Stock Out (Barang Keluar)'}</DialogTitle>
             <p class="text-sm text-muted-foreground">
                {type === 'IN' ? 'Add inventory to a warehouse.' : 'Reduce inventory from a warehouse.'}
            </p>
        </DialogHeader>
        <div class="grid gap-4 py-4">
            <div class="grid gap-2">
                <Label>Product</Label>
                <select 
                    bind:value={form.product_id}
                    class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <option value="" disabled>Select a product</option>
                    {#each products as p}
                        <option value={p.id}>{p.code} - {p.name}</option>
                    {/each}
                </select>
            </div>

            <div class="grid gap-2">
                <Label>Warehouse</Label>
                 <select 
                    bind:value={form.warehouse_id}
                    class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {#each warehouses as w}
                        <option value={w.id}>{w.name}</option>
                    {/each}
                </select>
            </div>

            <div class="grid grid-cols-2 gap-4">
                <div class="grid gap-2">
                    <Label>Quantity</Label>
                    <Input type="number" min="1" bind:value={form.quantity} />
                </div>
                 {#if type === 'IN'}
                    <div class="grid gap-2">
                        <Label>Unit Cost</Label>
                        <Input type="number" min="0" bind:value={form.unit_cost} />
                    </div>
                {/if}
            </div>

            <div class="grid gap-2">
                <Label>Notes</Label>
                <Input placeholder="Optional reference or notes" bind:value={form.notes} />
            </div>
        </div>
        <DialogFooter>
            <Button variant="outline" onclick={() => open = false}>Cancel</Button>
            <Button disabled={loading} onclick={handleSubmit}>
                {#if loading}
                    <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                {/if}
                Confirm
            </Button>
        </DialogFooter>
    </DialogContent>
</Dialog>

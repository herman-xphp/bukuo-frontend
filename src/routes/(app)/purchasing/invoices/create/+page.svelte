<script lang="ts">
    import { purchasingService } from '$lib/services/purchasing';
    import { productsService, contactsService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardContent } from '$lib/components/ui/card';
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Loader2, Plus, Trash2, Save, ArrowLeft } from 'lucide-svelte';
    import type { Product, Contact } from '$lib/types';

    let loading = $state(false);
    let suppliers: Contact[] = $state([]);
    let products: Product[] = $state([]);
    
    let invoiceDate = $state(new Date().toISOString().split('T')[0]);
    let dueDate = $state(new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]);
    let supplierId = $state('');
    let refNo = $state('');
    let notes = $state('');
    
    let items = $state([{ product_id: '', quantity: 1, unit_price: 0 }]);

    onMount(async () => {
         try {
             // Parallel fetch
             const [sRes, pRes] = await Promise.all([
                 contactsService.list({ type: 'SUPPLIER' }),
                 productsService.list({ limit: 100 })
             ]);

             if (sRes.data) {
                if (Array.isArray(sRes.data)) suppliers = sRes.data;
                else if ((sRes.data as any).items) suppliers = (sRes.data as any).items;
             }
             
             if (pRes.data) {
                if (Array.isArray(pRes.data)) products = pRes.data;
                else if ((pRes.data as any).items) products = (pRes.data as any).items;
             }
         } catch (e) {
             console.error("Failed to load dependencies", e);
         }
    });

    const subtotal = $derived(items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0));
    const tax = $derived(subtotal * 0.11);
    const total = $derived(subtotal + tax);

    function addItem() {
        items = [...items, { product_id: '', quantity: 1, unit_price: 0 }];
    }

    function removeItem(index: number) {
        items = items.filter((_, i) => i !== index);
    }

    function onProductChange(index: number, event: Event) {
        const select = event.target as HTMLSelectElement;
        const productId = select.value;
        const product = products.find(p => p.id === productId);
        if (product) {
            items[index].product_id = productId;
            items[index].unit_price = Number(product.purchase_price) || 0;
        }
    }

    async function handleSubmit() {
        if (!supplierId) return alert('Select a supplier');
        if (items.some(i => !i.product_id)) return alert('Select products for all items');

        loading = true;
        try {
            await purchasingService.createInvoice({
                supplier_id: supplierId,
                invoice_date: new Date(invoiceDate).toISOString(),
                due_date: new Date(dueDate).toISOString(),
                reference_no: refNo,
                items: items.map(i => ({
                    product_id: i.product_id,
                    quantity: Number(i.quantity),
                    unit_price: Number(i.unit_price)
                })),
                notes
            });
            goto('/purchasing/invoices');
        } catch (e) {
            console.error(e);
            alert('Failed to create invoice');
        } finally {
            loading = false;
        }
    }

    const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
</script>

<div class="space-y-6 max-w-4xl mx-auto">
    <div class="flex items-center gap-4">
        <Button variant="outline" size="icon" href="/purchasing/invoices">
            <ArrowLeft size={16} />
        </Button>
        <div>
            <h2 class="text-3xl font-bold tracking-tight">New Purchase Invoice</h2>
            <p class="text-muted-foreground">Record a bill from supplier</p>
        </div>
    </div>

    <Card>
        <CardContent class="p-6 space-y-6">
            <div class="grid grid-cols-2 gap-6">
                <div class="space-y-2">
                    <Label>Supplier</Label>
                    <select class={selectClass} bind:value={supplierId}>
                        <option value="" disabled selected>Select Supplier</option>
                        {#each suppliers as s}
                            <option value={s.id}>{s.name}</option>
                        {/each}
                    </select>
                </div>
                <div class="space-y-2">
                    <Label>Dimensions</Label>
                    <div class="flex gap-2">
                         <div class="flex-1 space-y-1">
                             <Label class="text-xs text-muted-foreground">Date</Label>
                             <Input type="date" bind:value={invoiceDate} />
                         </div>
                         <div class="flex-1 space-y-1">
                             <Label class="text-xs text-muted-foreground">Due Date</Label>
                             <Input type="date" bind:value={dueDate} />
                         </div>
                    </div>
                </div>
            </div>
            
            <div class="grid grid-cols-2 gap-6">
                 <div class="space-y-2">
                    <Label>External Reference #</Label>
                    <Input bind:value={refNo} placeholder="e.g. INV-2024-001 from Supplier" />
                </div>
                 <div class="space-y-2">
                     <Label>Notes</Label>
                     <Input bind:value={notes} placeholder="Optional notes..." />
                </div>
            </div>

            <div class="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead class="w-24">Qty</TableHead>
                            <TableHead class="w-32">Price</TableHead>
                            <TableHead class="w-32 text-right">Total</TableHead>
                            <TableHead class="w-12"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {#each items as item, i}
                            <TableRow>
                                <TableCell>
                                    <select class={selectClass} value={item.product_id} onchange={(e) => onProductChange(i, e)}>
                                        <option value="" disabled selected>Select Product</option>
                                        {#each products as p}
                                            <option value={p.id}>{p.name}</option>
                                        {/each}
                                    </select>
                                </TableCell>
                                <TableCell>
                                    <Input type="number" min="1" bind:value={item.quantity} />
                                </TableCell>
                                <TableCell>
                                    <Input type="number" min="0" bind:value={item.unit_price} />
                                </TableCell>
                                <TableCell class="text-right">
                                    {(item.quantity * item.unit_price).toLocaleString()}
                                </TableCell>
                                <TableCell>
                                    <Button variant="ghost" size="icon" onclick={() => removeItem(i)}>
                                        <Trash2 size={16} class="text-destructive" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        {/each}
                    </TableBody>
                </Table>
            </div>
            
            <Button variant="outline" onclick={addItem} class="w-full gap-2 border-dashed">
                <Plus size={16} /> Add Item
            </Button>

            <div class="flex flex-col items-end space-y-2 pt-4 border-t">
                <div class="flex justify-between w-64 text-sm">
                    <span>Subtotal</span>
                    <span>{subtotal.toLocaleString()}</span>
                </div>
                <div class="flex justify-between w-64 text-sm">
                    <span>Tax (11%)</span>
                    <span>{tax.toLocaleString()}</span>
                </div>
                <div class="flex justify-between w-64 font-bold text-lg">
                    <span>Total</span>
                    <span>{total.toLocaleString()}</span>
                </div>
            </div>

            <div class="flex justify-end pt-4">
                <Button size="lg" onclick={handleSubmit} disabled={loading} class="gap-2">
                    {#if loading}
                        <Loader2 class="animate-spin" size={16} />
                    {/if}
                    <Save size={16} /> Create Invoice
                </Button>
            </div>
        </CardContent>
    </Card>
</div>

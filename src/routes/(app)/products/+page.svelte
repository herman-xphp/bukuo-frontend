<script lang="ts">
    import { productsService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Loader2, Plus, Trash2, Search, Package } from 'lucide-svelte';
    import { slide } from 'svelte/transition';

    let products: any[] = $state([]);
    let loading = $state(true);
    let showModal = $state(false);
    let saving = $state(false);
    let searchQuery = $state('');

    let formData = $state({
        name: '',
        sku: '',
        description: '',
        price: "0",
        cost: "0",

        unit_id: '',
        category_id: ''
    });

    onMount(loadProducts);

    async function loadProducts() {
        loading = true;
        try {
            const res = await productsService.list();
            products = res.data || [];
        } catch (err: any) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    async function handleSubmit() {
        saving = true;
        try {
            // Ensure numbers
            const payload = {
                ...formData,
                price: parseFloat(String(formData.price)),
                cost: parseFloat(String(formData.cost))
            };
            await productsService.create(payload);
            showModal = false;
            resetForm();
            await loadProducts();
        } catch (err: any) {
             alert(err.message || 'Create failed');
        } finally {
            saving = false;
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure?')) return;
        try {
            await productsService.delete(id);
            await loadProducts();
        } catch (err: any) {
             alert(err.message || 'Delete failed');
        }
    }

    function resetForm() {
        formData = { name: '', sku: '', description: '', price: "0", cost: "0", unit_id: '', category_id: '' };

    }

    const filteredProducts = $derived(products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase())));
    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
</script>

<div class="space-y-6">
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Products</h2>
            <p class="text-muted-foreground">Manage inventory items and services</p>
        </div>
        <div class="flex gap-2">
             <Button variant="outline" href="/settings/units">Units</Button>
             <Button variant="outline" href="/settings/categories">Categories</Button>
             <Button onclick={() => { resetForm(); showModal = true; }} class="gap-2">
                <Plus size={16} /> Add Product
            </Button>
        </div>
    </div>

    <div class="relative max-w-sm">
         <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
         <Input type="search" placeholder="Search products..." class="pl-8" bind:value={searchQuery} />
    </div>

    <Card>
        <CardContent class="p-0">
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>SKU</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead class="text-right">Price</TableHead>
                        <TableHead class="text-right">Cost</TableHead>
                        <TableHead class="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if loading}
                        <TableRow>
                            <TableCell colspan="5" class="h-24 text-center">
                                <Loader2 class="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                            </TableCell>
                        </TableRow>
                    {:else if filteredProducts.length === 0}
                         <TableRow>
                            <TableCell colspan="5" class="h-24 text-center text-muted-foreground">
                                No products found.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each filteredProducts as product}
                            <TableRow>
                                <TableCell class="font-mono text-sm">{product.sku}</TableCell>
                                <TableCell class="font-medium">
                                    <div class="flex items-center gap-2">
                                        <Package size={16} class="text-muted-foreground" />
                                        {product.name}
                                    </div>
                                </TableCell>
                                <TableCell class="text-right font-mono">{currencyFormatter.format(product.price)}</TableCell>
                                <TableCell class="text-right font-mono text-muted-foreground">{currencyFormatter.format(product.cost)}</TableCell>
                                <TableCell class="text-right">
                                    <Button variant="ghost" size="icon" class="text-destructive hover:bg-destructive/10" onclick={() => handleDelete(product.id)}>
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
</div>

{#if showModal}
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" transition:slide>
        <Card class="w-full max-w-lg shadow-lg">
            <CardHeader>
                <CardTitle>New Product</CardTitle>
                <CardDescription>Add a new item to your catalog.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onsubmit={(e) => { e.preventDefault(); handleSubmit(); }} class="space-y-4">
                    <div class="grid grid-cols-2 gap-4">
                        <div class="grid gap-2">
                            <Label>SKU</Label>
                            <Input bind:value={formData.sku} required placeholder="PROD-001" />
                        </div>
                         <div class="grid gap-2">
                            <Label>Name</Label>
                            <Input bind:value={formData.name} required placeholder="Product Name" />
                        </div>
                    </div>
                    
                    <div class="grid gap-2">
                        <Label>Description</Label>
                        <Input bind:value={formData.description} placeholder="Short description" />
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div class="grid gap-2">
                             <Label>Sale Price</Label>
                             <Input type="number" bind:value={formData.price} />

                        </div>
                         <div class="grid gap-2">
                             <Label>Cost Price</Label>
                             <Input type="number" bind:value={formData.cost} />

                        </div>
                    </div>
                    
                    <div class="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onclick={() => showModal = false}>Cancel</Button>
                        <Button type="submit" disabled={saving}>
                            {#if saving}
                                <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                            {/if}
                            Create Product
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    </div>
{/if}

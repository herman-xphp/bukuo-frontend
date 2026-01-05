<script lang="ts">
    import { productsService, commonService, uploadService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table'
    import { Loader2, Plus, Trash2, Search, Package, Pencil, Image, Upload, CheckCircle, XCircle } from 'lucide-svelte';
    import { slide, fade } from 'svelte/transition';
    import type { Product, Category, Unit } from '$lib/types';
    import { toast } from 'svelte-sonner';
    import ConfirmationModal from '$lib/components/ui/ConfirmationModal.svelte';

    let products: Product[] = $state([]);
    let categories: Category[] = $state([]);
    let units: Unit[] = $state([]);
    let loading = $state(true);
    let showModal = $state(false);
    let saving = $state(false);
    let uploading = $state(false);
    let searchQuery = $state('');
    let editingProduct: Product | null = $state(null);
    let fileInput: HTMLInputElement = $state()!;

    let showDeleteModal = $state(false);
    let deleteTarget: Product | null = $state(null);
    let deleting = $state(false);

    let formData = $state({
        name: '',
        sku: '',
        description: '',
        price: "0",
        cost: "0",
        unit_id: '',
        category_id: '',
        image_url: ''
    });

    onMount(loadData);

    async function loadData() {
        loading = true;
        try {
            const [productsRes, categoriesRes, unitsRes] = await Promise.all([
                productsService.list(),
                commonService.categories.list(),
                commonService.units.list()
            ]);
            
            // Handle Products
            console.log('Products API Response:', productsRes);
            if (productsRes && productsRes.data) {
                let items: any[] = [];
                if (Array.isArray(productsRes.data)) {
                    items = productsRes.data;
                } else if (Array.isArray((productsRes.data as any).items)) {
                    items = (productsRes.data as any).items;
                }
                console.log('Extracted items:', items);
                products = items;
            } else {
                products = [];
            }

            // Handle Categories
            if (categoriesRes && categoriesRes.data) {
                if (Array.isArray(categoriesRes.data)) {
                    categories = categoriesRes.data;
                } else if (Array.isArray((categoriesRes.data as any).items)) {
                    categories = (categoriesRes.data as any).items;
                }
            } else {
                categories = [];
            }

            // Handle Units
            if (unitsRes && unitsRes.data) {
                if (Array.isArray(unitsRes.data)) {
                    units = unitsRes.data;
                } else if (Array.isArray((unitsRes.data as any).items)) {
                    units = (unitsRes.data as any).items;
                }
            } else {
                units = [];
            }
        } catch (err: any) {
            console.error(err);
            products = [];
        } finally {
            loading = false;
        }
    }

    function openCreateModal() {
        editingProduct = null;
        resetForm();
        showModal = true;
    }

    function openEditModal(product: Product) {
        editingProduct = product;
        formData = {
            name: product.name,
            sku: product.code,
            description: product.description || '',
            price: product.sales_price,
            cost: product.purchase_price,
            unit_id: product.unit_id || '',
            category_id: product.category_id || '',
            image_url: product.image_url || ''
        };
        showModal = true;
    }

    async function handleSubmit() {
        saving = true;
        try {
            const payload: Record<string, any> = {
                code: formData.sku,
                name: formData.name,
                description: formData.description,
                image_url: formData.image_url || undefined,
                unit_id: formData.unit_id || undefined,
                category_id: formData.category_id || undefined,
                sales_price: formData.price.toString(),
                purchase_price: formData.cost.toString(),
            };

            if (editingProduct) {
                // When editing, use the existing product's account IDs and type
                payload.type = editingProduct.type;
                payload.sales_account_id = editingProduct.sales_account_id;
                payload.purchase_account_id = editingProduct.purchase_account_id;
                payload.is_active = editingProduct.is_active;
                payload.is_active = editingProduct.is_active;
                await productsService.update(editingProduct.id, payload);
                toast.success('Product updated successfully!');
            } else {
                // For new products, we need valid account IDs
                // TODO: Allow user to select accounts or fetch default accounts
                payload.type = 'GOODS';
                // These should be actual account UUIDs - for now using placeholders
                await productsService.create(payload);
                toast.success('Product created successfully!');
            }
            
            showModal = false;
            resetForm();
            await loadData();
        } catch (err: any) {
            toast.error(err.message || 'Failed to save product');
        } finally {
            saving = false;
        }
    }

    function requestDelete(product: Product) {
        deleteTarget = product;
        showDeleteModal = true;
    }

    async function confirmDelete() {
        if (!deleteTarget) return;
        deleting = true;
        try {
            await productsService.delete(deleteTarget.id);
            toast.success('Product deleted successfully!');
            await loadData();
            showDeleteModal = false;
        } catch (err: any) {
            toast.error(err.message || 'Failed to delete product');
        } finally {
            deleting = false;
        }
    }

    function resetForm() {
        formData = { name: '', sku: '', description: '', price: "0", cost: "0", unit_id: '', category_id: '', image_url: '' };
        editingProduct = null;
    }

    async function handleFileUpload(event: Event) {
        const target = event.target as HTMLInputElement;
        const file = target.files?.[0];
        if (!file) return;

        uploading = true;
        try {
            const result = await uploadService.upload(file);
            formData.image_url = result.url;
        } catch (err: any) {
            toast.error(err.message || 'Upload failed');
        } finally {
            uploading = false;
        }
    }

    const filteredProducts = $derived((Array.isArray(products) ? products : []).filter(p => p?.name?.toLowerCase().includes(searchQuery.toLowerCase()) || p?.code?.toLowerCase().includes(searchQuery.toLowerCase())));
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
             <Button onclick={openCreateModal} class="gap-2">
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
                        <TableHead class="w-16">Image</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead class="text-right">Price</TableHead>
                        <TableHead class="text-right">Cost</TableHead>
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
                    {:else if filteredProducts.length === 0}
                         <TableRow>
                            <TableCell colspan="7" class="h-48">
                                <div class="flex flex-col items-center justify-center py-8 text-center">
                                    <div class="mb-4 rounded-full bg-muted p-4">
                                        <Package class="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <h3 class="font-semibold text-foreground mb-1">No products yet</h3>
                                    <p class="text-sm text-muted-foreground mb-4">Get started by adding your first product.</p>
                                    <Button size="sm" onclick={openCreateModal}>
                                        <Plus size={14} class="mr-1" /> Add Product
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each filteredProducts as product}
                            <TableRow>
                                <TableCell>
                                    {#if product.image_url}
                                        <img src={product.image_url} alt={product.name} class="w-10 h-10 rounded object-cover" />
                                    {:else}
                                        <div class="w-10 h-10 rounded bg-muted flex items-center justify-center">
                                            <Image size={16} class="text-muted-foreground" />
                                        </div>
                                    {/if}
                                </TableCell>
                                <TableCell class="font-mono text-sm">{product.code}</TableCell>
                                <TableCell class="font-medium">
                                    <div class="flex items-center gap-2">
                                        <Package size={16} class="text-muted-foreground" />
                                        {product.name}
                                    </div>
                                </TableCell>
                                <TableCell class="text-muted-foreground text-sm">
                                    {categories.find(c => c.id === product.category_id)?.name || '-'}
                                </TableCell>
                                <TableCell class="text-right font-mono">{currencyFormatter.format(parseFloat(product.sales_price))}</TableCell>
                                <TableCell class="text-right font-mono text-muted-foreground">{currencyFormatter.format(parseFloat(product.purchase_price))}</TableCell>
                                <TableCell class="text-right">
                                    <div class="flex justify-end gap-1">
                                        <Button variant="ghost" size="icon" onclick={() => openEditModal(product)}>
                                            <Pencil size={16} />
                                        </Button>
                                        <Button variant="ghost" size="icon" class="text-destructive hover:bg-destructive/10" onclick={() => requestDelete(product)}>
                                            <Trash2 size={16} />
                                        </Button>
                                    </div>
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
        <Card class="w-full max-w-2xl shadow-lg">
            <CardHeader>
                <CardTitle>{editingProduct ? 'Edit Product' : 'New Product'}</CardTitle>
                <CardDescription>{editingProduct ? 'Update product details.' : 'Add a new item to your catalog.'}</CardDescription>
            </CardHeader>
            <CardContent>
                <form onsubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
                    <div class="flex gap-6">
                        <!-- Left: Image Upload -->
                        <div class="w-40 shrink-0">
                            <Label class="mb-2 block">Product Image</Label>
                            <div class="relative">
                                <input
                                    type="file"
                                    accept="image/*"
                                    class="hidden"
                                    bind:this={fileInput}
                                    onchange={handleFileUpload}
                                />
                                {#if formData.image_url}
                                    <div class="relative group">
                                        <img 
                                            src={formData.image_url} 
                                            alt="Preview" 
                                            class="w-40 h-40 rounded-lg object-cover border-2 border-border shadow-sm" 
                                        />
                                        <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                                            <Button 
                                                type="button" 
                                                size="sm" 
                                                variant="secondary"
                                                onclick={() => fileInput?.click()}
                                            >
                                                <Upload size={14} />
                                            </Button>
                                            <Button 
                                                type="button" 
                                                size="sm" 
                                                variant="destructive"
                                                onclick={() => formData.image_url = ''}
                                            >
                                                <Trash2 size={14} />
                                            </Button>
                                        </div>
                                    </div>
                                {:else}
                                    <button
                                        type="button"
                                        class="w-40 h-40 rounded-lg border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 bg-muted/20 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
                                        onclick={() => fileInput?.click()}
                                        disabled={uploading}
                                    >
                                        {#if uploading}
                                            <Loader2 size={24} class="animate-spin text-muted-foreground" />
                                            <span class="text-xs text-muted-foreground">Uploading...</span>
                                        {:else}
                                            <Upload size={24} class="text-muted-foreground" />
                                            <span class="text-xs text-muted-foreground text-center px-2">Click to upload</span>
                                        {/if}
                                    </button>
                                {/if}
                            </div>
                            <p class="text-xs text-muted-foreground mt-2 text-center">Max 2MB<br/>JPG, PNG, GIF</p>
                        </div>

                        <!-- Right: Form Fields -->
                        <div class="flex-1 space-y-4">
                            <div class="grid grid-cols-2 gap-4">
                                <div class="grid gap-2">
                                    <Label>SKU</Label>
                                    <Input bind:value={formData.sku} required placeholder="PROD-001" disabled={!!editingProduct} />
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
                                    <Label>Category</Label>
                                    <select 
                                        bind:value={formData.category_id} 
                                        class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                                    >
                                        <option value="">No Category</option>
                                        {#each categories as cat}
                                            <option value={cat.id}>{cat.name}</option>
                                        {/each}
                                    </select>
                                </div>
                                <div class="grid gap-2">
                                    <Label>Unit</Label>
                                    <select 
                                        bind:value={formData.unit_id} 
                                        class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                                    >
                                        <option value="">Select Unit</option>
                                        {#each units as unit}
                                            <option value={unit.id}>{unit.name}</option>
                                        {/each}
                                    </select>
                                </div>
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
                        </div>
                    </div>
                    
                    <div class="flex justify-end gap-2 pt-6 mt-6 border-t">
                        <Button type="button" variant="outline" onclick={() => showModal = false}>Cancel</Button>
                        <Button type="submit" disabled={saving || uploading}>
                            {#if saving}
                                <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                            {/if}
                            {editingProduct ? 'Save Changes' : 'Create Product'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    </div>
{/if}

    <ConfirmationModal 
        bind:open={showDeleteModal}
        title="Delete Product"
        description={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmText="Delete Product"
        variant="destructive"
        loading={deleting}
        onConfirm={confirmDelete}
    />

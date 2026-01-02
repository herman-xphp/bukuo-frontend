<script lang="ts">
    import { commonService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, Plus, Trash2, Home } from 'lucide-svelte';
    import { slide } from 'svelte/transition';

    let warehouses: any[] = $state([]);
    let loading = $state(true);
    let showModal = $state(false);
    let saving = $state(false);
    let formData = $state({ name: '', location: '', is_default: false });

    onMount(loadWarehouses);

    async function loadWarehouses() {
        loading = true;
        try {
            const res = await commonService.warehouses.list();
            warehouses = res.data || [];
        } catch (err: any) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    async function handleSubmit() {
        saving = true;
        try {
            await commonService.warehouses.create(formData);
            showModal = false;
            formData = { name: '', location: '', is_default: false };
            await loadWarehouses();
        } catch (err: any) {
             alert(err.message || 'Create failed');
        } finally {
            saving = false;
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure?')) return;
        try {
            await commonService.warehouses.delete(id);
            await loadWarehouses();
        } catch (err: any) {
             alert(err.message || 'Delete failed');
        }
    }
</script>

<div class="space-y-6 max-w-4xl mx-auto">
    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Warehouses</h2>
            <p class="text-muted-foreground">Manage storage locations</p>
        </div>
        <Button onclick={() => showModal = true} class="gap-2">
            <Plus size={16} /> Add Warehouse
        </Button>
    </div>

    <Card>
        <CardContent class="p-0">
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Default</TableHead>
                        <TableHead class="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if loading}
                        <TableRow>
                             <TableCell colspan="4" class="h-24 text-center">
                                <Loader2 class="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                            </TableCell>
                        </TableRow>
                    {:else if warehouses.length === 0}
                         <TableRow>
                            <TableCell colspan="4" class="h-24 text-center text-muted-foreground">
                                No warehouses found.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each warehouses as wh}
                            <TableRow>
                                <TableCell class="font-medium">
                                    <div class="flex items-center gap-2">
                                        <Home size={16} class="text-muted-foreground" />
                                        {wh.name}
                                    </div>
                                </TableCell>
                                <TableCell>{wh.location || '-'}</TableCell>
                                <TableCell>
                                    {#if wh.is_default}
                                        <Badge variant="default">Default</Badge>
                                    {/if}
                                </TableCell>
                                <TableCell class="text-right">
                                    <Button variant="ghost" size="icon" class="text-destructive hover:bg-destructive/10" onclick={() => handleDelete(wh.id)}>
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
        <Card class="w-full max-w-md shadow-lg">
            <CardHeader>
                <CardTitle>New Warehouse</CardTitle>
                <CardDescription>Add a new storage location.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onsubmit={(e) => { e.preventDefault(); handleSubmit(); }} class="space-y-4">
                    <div class="grid gap-2">
                         <Label>Name</Label>
                         <Input bind:value={formData.name} required placeholder="Main Warehouse" />
                    </div>
                     <div class="grid gap-2">
                         <Label>Location</Label>
                         <Input bind:value={formData.location} placeholder="Address or specific location" />
                    </div>
                    <div class="flex items-center gap-2">
                        <input type="checkbox" id="is_default" bind:checked={formData.is_default} class="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                        <Label htmlFor="is_default">Set as default warehouse</Label>

                    </div>
                    
                    <div class="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onclick={() => showModal = false}>Cancel</Button>
                        <Button type="submit" disabled={saving}>
                            {#if saving}
                                <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                            {/if}
                            Create
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    </div>
{/if}

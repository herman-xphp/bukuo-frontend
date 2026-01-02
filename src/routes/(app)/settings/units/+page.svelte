<script lang="ts">
    import { commonService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Loader2, Plus, Trash2 } from 'lucide-svelte';
    import { slide } from 'svelte/transition';

    let units: any[] = $state([]);
    let loading = $state(true);
    let showModal = $state(false);
    let saving = $state(false);
    let formData = $state({ name: '', symbol: '' });

    onMount(loadUnits);

    async function loadUnits() {
        loading = true;
        try {
            const res = await commonService.units.list();
            units = res.data || [];
        } catch (err: any) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    async function handleSubmit() {
        saving = true;
        try {
            await commonService.units.create(formData);
            showModal = false;
            formData = { name: '', symbol: '' };
            await loadUnits();
        } catch (err: any) {
             alert(err.message || 'Create failed');
        } finally {
            saving = false;
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure?')) return;
        try {
            await commonService.units.delete(id);
            await loadUnits();
        } catch (err: any) {
             alert(err.message || 'Delete failed');
        }
    }
</script>

<div class="space-y-6 max-w-4xl mx-auto">
    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Units of Measure</h2>
            <p class="text-muted-foreground">Manage units for products (e.g., pcs, kg, box)</p>
        </div>
        <Button onclick={() => showModal = true} class="gap-2">
            <Plus size={16} /> Add Unit
        </Button>
    </div>

    <Card>
        <CardContent class="p-0">
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Symbol</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead class="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if loading}
                        <TableRow>
                             <TableCell colspan="3" class="h-24 text-center">
                                <Loader2 class="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                            </TableCell>
                        </TableRow>
                    {:else if units.length === 0}
                         <TableRow>
                            <TableCell colspan="3" class="h-24 text-center text-muted-foreground">
                                No units found.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each units as unit}
                            <TableRow>
                                <TableCell class="font-bold">{unit.symbol}</TableCell>
                                <TableCell>{unit.name}</TableCell>
                                <TableCell class="text-right">
                                    <Button variant="ghost" size="icon" class="text-destructive hover:bg-destructive/10" onclick={() => handleDelete(unit.id)}>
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
        <Card class="w-full max-w-sm shadow-lg">
            <CardHeader>
                <CardTitle>New Unit</CardTitle>
                <CardDescription>Add a new unit of measure.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onsubmit={(e) => { e.preventDefault(); handleSubmit(); }} class="space-y-4">
                    <div class="grid gap-2">
                         <Label>Name</Label>
                         <Input bind:value={formData.name} required placeholder="Kilogram" />
                    </div>
                    <div class="grid gap-2">
                         <Label>Symbol</Label>
                         <Input bind:value={formData.symbol} required placeholder="kg" />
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

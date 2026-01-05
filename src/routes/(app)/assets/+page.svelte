<script lang="ts">
    import { fixedAssetService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Plus, Pencil, Play, Loader2 } from 'lucide-svelte';
    import { Input } from '$lib/components/ui/input';
    import {
        Table,
        TableBody,
        TableCell,
        TableHead,
        TableHeader,
        TableRow
    } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import type { FixedAsset } from '$lib/services/fixed-assets'; 
    import { toast } from 'svelte-sonner';
    import { periodsService } from '$lib/services/periods';
    import {
        Dialog,
        DialogContent,
        DialogDescription,
        DialogFooter,
        DialogHeader,
        DialogTitle,
    } from "$lib/components/ui/dialog";
    import { Label } from "$lib/components/ui/label";
    import type { Period } from '$lib/types';

    let assets: FixedAsset[] = $state([]);
    let loading = $state(false);
    
    // Depreciation State
    let showRunDepreciation = $state(false);
    let periods: Period[] = $state([]);
    let selectedPeriodId = $state('');
    let depreciating = $state(false);

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });

    async function loadAssets() {
        loading = true;
        try {
            const res = await fixedAssetService.list();
             if (res.data) {
                if (Array.isArray(res.data)) assets = res.data;
                else if ((res.data as any).items) assets = (res.data as any).items;
            }
        } catch (err: any) {
            console.error(err);
            toast.error("Failed to load assets");
        } finally {
            loading = false;
        }
    }

    async function openDepreciationDialog() {
        showRunDepreciation = true;
        try {
            const res = await periodsService.list();
             periods = (Array.isArray(res.data) ? res.data : (res.data as any).items || []).filter((p: Period) => p.status === 'OPEN');
        } catch (e) {
            console.error(e);
            toast.error("Failed to load periods");
        }
    }

    async function handleRunDepreciation() {
        if (!selectedPeriodId) return;
        depreciating = true;
        try {
            await fixedAssetService.depreciate(selectedPeriodId);
            toast.success("Depreciation run successfully!");
            showRunDepreciation = false;
            await loadAssets();
        } catch (e: any) {
            console.error(e);
            toast.error(e.message || "Failed to run depreciation");
        } finally {
            depreciating = false;
        }
    }

    onMount(loadAssets);
</script>

<div class="space-y-6">
    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Fixed Assets</h2>
            <p class="text-muted-foreground">Manage company assets and depreciation</p>
        </div>
        <div class="flex gap-2">
            <Button variant="outline" onclick={openDepreciationDialog}>
                <Play class="mr-2 h-4 w-4" /> Run Depreciation
            </Button>
            <Button href="/assets/new">
                <Plus class="mr-2 h-4 w-4" /> New Asset
            </Button>
        </div>
    </div>

    <div class="rounded-md border">
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Asset Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Acquired Date</TableHead>
                    <TableHead class="text-right">Cost</TableHead>
                    <TableHead class="text-right">Book Value</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead class="w-[50px]"></TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {#if assets.length === 0 && !loading}
                     <TableRow>
                        <TableCell colSpan={7} class="text-center h-24 text-muted-foreground">
                            No assets found.
                        </TableCell>
                    </TableRow>
                {:else}
                    {#each assets as asset}
                        <TableRow>
                            <TableCell class="font-mono">{asset.asset_code}</TableCell>
                            <TableCell>{asset.name}</TableCell>
                            <TableCell>{new Date(asset.acquisition_date).toLocaleDateString()}</TableCell>
                            <TableCell class="text-right">{currencyFormatter.format(asset.acquisition_cost)}</TableCell>
                            <TableCell class="text-right">{currencyFormatter.format(asset.net_book_value)}</TableCell>
                            <TableCell>
                                <Badge variant={asset.status === 'ACTIVE' ? 'default' : 'secondary'}>
                                    {asset.status}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <Button variant="ghost" size="icon" href={`/assets/${asset.id}`}>
                                     <Pencil size={16} /> 
                                </Button>
                            </TableCell>
                        </TableRow>
                    {/each}
                {/if}
            </TableBody>
        </Table>
    </div>

    <Dialog bind:open={showRunDepreciation}>
        <DialogContent class="sm:max-w-[425px]">
            <DialogHeader>
                <DialogTitle>Run Depreciation</DialogTitle>
                <DialogDescription>
                    Calculate and post depreciation expenses for all active assets for the selected period.
                </DialogDescription>
            </DialogHeader>
            <div class="grid gap-4 py-4">
                <div class="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="period" class="text-right">Period</Label>
                    <select id="period" bind:value={selectedPeriodId} class="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                        <option value="" disabled selected>Select a period</option>
                        {#each periods as period}
                            <option value={period.id}>{period.name}</option>
                        {/each}
                    </select>
                </div>
            </div>
            <DialogFooter>
                <Button type="submit" onclick={handleRunDepreciation} disabled={depreciating || !selectedPeriodId}>
                    {#if depreciating}
                        <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                    {/if}
                    Run Process
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
</div>

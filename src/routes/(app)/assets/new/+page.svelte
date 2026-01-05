<script lang="ts">
    import { fixedAssetService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
    import { Textarea } from '$lib/components/ui/textarea';
    import { Loader2, Save, ArrowLeft } from 'lucide-svelte';
    import type { AssetCategory, FixedAsset } from '$lib/services/fixed-assets';
    import { toast } from 'svelte-sonner';

    let loading = $state(false);
    let categories: AssetCategory[] = $state([]);
    
    // Form Data
    let name = $state('');
    let asset_code = $state('');
    let description = $state('');
    let category_id = $state('');
    let acquisition_date = $state(new Date().toISOString().split('T')[0]);
    let acquisition_cost = $state(0);
    let residual_value = $state(0);
    let useful_life_months = $state(0);
    let depreciation_method: FixedAsset['depreciation_method'] = $state('STRAIGHT_LINE');
    let location = $state('');

    onMount(async () => {
        try {
            const res = await fixedAssetService.listCategories();
            if (res.data) {
                categories = Array.isArray(res.data) ? res.data : (res.data as any).items || [];
            }
        } catch (e) {
            console.error("Failed to load categories", e);
            toast.error("Failed to load asset categories");
        }
    });

    async function handleSubmit() {
        if (!name || !category_id || acquisition_cost < 0) {
            toast.error("Please fill in required fields correctly");
            return;
        }

        loading = true;
        try {
            await fixedAssetService.create({
                name,
                asset_code,
                description,
                category_id,
                acquisition_date: new Date(acquisition_date).toISOString(),
                acquisition_cost: Number(acquisition_cost),
                residual_value: Number(residual_value),
                useful_life_months: Number(useful_life_months),
                depreciation_method,
                location
            });
            toast.success("Asset created successfully");
            goto('/assets');
        } catch (e: any) {
            console.error(e);
            toast.error(e.message || 'Failed to create asset');
        } finally {
            loading = false;
        }
    }

    function onCategoryChange() {
        // Optional: Auto-fill useful life and method from category if selected
        const cat = categories.find(c => c.id === category_id);
        if (cat) {
            if (!useful_life_months) useful_life_months = cat.default_life_months;
            // if (!depreciation_method) depreciation_method = cat.default_method as any;
        }
    }

    const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
</script>

<div class="space-y-6 max-w-3xl mx-auto">
    <div class="flex items-center gap-4">
        <Button variant="outline" size="icon" href="/assets">
            <ArrowLeft size={16} />
        </Button>
        <div>
            <h2 class="text-3xl font-bold tracking-tight">New Asset</h2>
            <p class="text-muted-foreground">Register a new fixed asset</p>
        </div>
    </div>

    <Card>
        <CardContent class="p-6 space-y-6">
            <!-- General Info -->
            <div class="grid grid-cols-2 gap-6">
                <div class="space-y-2">
                    <Label>Asset Name <span class="text-red-500">*</span></Label>
                    <Input bind:value={name} placeholder="e.g. MacBook Pro M3" />
                </div>
                <div class="space-y-2">
                    <Label>Asset Code</Label>
                    <Input bind:value={asset_code} placeholder="e.g. FA-2024-001 (Optional)" />
                </div>
                <div class="space-y-2">
                     <Label>Category <span class="text-red-500">*</span></Label>
                     <select class={selectClass} bind:value={category_id} onchange={onCategoryChange}>
                        <option value="" disabled selected>Select Category</option>
                        {#each categories as c}
                            <option value={c.id}>{c.name}</option>
                        {/each}
                    </select>
                </div>
                <div class="space-y-2">
                    <Label>Location</Label>
                    <Input bind:value={location} placeholder="e.g. HQ - IT Dept" />
                </div>
            </div>

            <div class="space-y-2">
                <Label>Description</Label>
                <Textarea bind:value={description} placeholder="Asset description, serial number, etc." />
            </div>

            <!-- Financial Info -->
            <div class="border-t pt-4 mt-2">
                 <h3 class="text-lg font-medium mb-4">Financial Details</h3>
                 <div class="grid grid-cols-2 gap-6">
                     <div class="space-y-2">
                        <Label>Acquisition Date <span class="text-red-500">*</span></Label>
                        <Input type="date" bind:value={acquisition_date} />
                    </div>
                    <div class="space-y-2">
                        <Label>Acquisition Cost <span class="text-red-500">*</span></Label>
                        <Input type="number" min="0" bind:value={acquisition_cost} />
                    </div>
                    <div class="space-y-2">
                        <Label>Residual Value</Label>
                        <Input type="number" min="0" bind:value={residual_value} />
                    </div>
                 </div>
            </div>

            <!-- Depreciation Info -->
             <div class="border-t pt-4 mt-2">
                 <h3 class="text-lg font-medium mb-4">Depreciation Settings</h3>
                 <div class="grid grid-cols-2 gap-6">
                      <div class="space-y-2">
                        <Label>Method <span class="text-red-500">*</span></Label>
                        <select class={selectClass} bind:value={depreciation_method}>
                            <option value="STRAIGHT_LINE">Straight Line</option>
                            <option value="DECLINING_BALANCE">Declining Balance</option>
                            <option value="DOUBLE_DECLINING">Double Declining</option>
                            <option value="SUM_OF_YEARS">Sum of Years</option>
                        </select>
                     </div>
                     <div class="space-y-2">
                        <Label>Useful Life (Months) <span class="text-red-500">*</span></Label>
                        <Input type="number" min="1" bind:value={useful_life_months} />
                        <p class="text-xs text-muted-foreground">
                            {Math.floor(useful_life_months / 12)} years {useful_life_months % 12} months
                        </p>
                    </div>
                 </div>
            </div>

            <div class="flex justify-end pt-4">
                <Button size="lg" onclick={handleSubmit} disabled={loading} class="gap-2">
                    {#if loading}
                        <Loader2 class="animate-spin" size={16} />
                    {/if}
                    <Save size={16} /> Save Asset
                </Button>
            </div>
        </CardContent>
    </Card>
</div>

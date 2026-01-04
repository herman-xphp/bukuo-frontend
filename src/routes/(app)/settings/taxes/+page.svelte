<script lang="ts">
    import { onMount } from 'svelte';
    import { commonService, accountsService } from '$lib/services/modules';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
    import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '$lib/components/ui/dialog';
    // Use native select for simplicity and robustness
    import { Plus, Trash2, Loader2, Percent } from 'lucide-svelte';
    import { toast } from 'svelte-sonner';
    import type { TaxRate, Account } from '$lib/types';

    let taxes: TaxRate[] = $state([]);
    let accounts: Account[] = $state([]);
    let loading = $state(true);
    let open = $state(false);
    let saving = $state(false);

    // Filtered accounts
    let liabilityAccounts = $derived(accounts.filter(a => a.type === 'LIABILITY'));
    let assetExpenseAccounts = $derived(accounts.filter(a => a.type === 'ASSET' || a.type === 'EXPENSE'));

    let formData = $state({
        name: '',
        code: '',
        type: 'VAT' as TaxRate['type'],
        rate: 0,
        sales_account_id: '',
        purchase_account_id: '',
        description: ''
    });

    onMount(async () => {
        await Promise.all([loadTaxes(), loadAccounts()]);
    });

    async function loadTaxes() {
        loading = true;
        try {
            const res = await commonService.taxes.list();
            taxes = res.data || [];
        } catch (e: any) {
            console.error(e);
            toast.error('Failed to load tax rates');
        } finally {
            loading = false;
        }
    }

    async function loadAccounts() {
         try {
            const res = await accountsService.list({ limit: 1000 }); // Fetch all
            // @ts-ignore - API response type might be wrapped differently or straightforward
            accounts = res.data?.items || res.data || [];
        } catch (e: any) {
            console.error(e);
            toast.error('Failed to load accounts');
        }
    }

    async function handleSubmit() {
        if (!formData.name || !formData.code || !formData.sales_account_id || !formData.purchase_account_id) {
            toast.error('Please fill in all required fields');
            return;
        }
        saving = true;
        try {
            // @ts-ignore - Partial<TaxRate> check
            await commonService.taxes.create(formData);
            toast.success('Tax rate created');
            open = false;
            resetForm();
            loadTaxes();
        } catch (e: any) {
            toast.error(e.message || 'Failed to create tax rate');
        } finally {
            saving = false;
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this tax rate?')) return;
        try {
            await commonService.taxes.delete(id);
            toast.success('Tax rate deleted');
            loadTaxes();
        } catch (e: any) {
            toast.error(e.message || 'Failed to delete');
        }
    }

    function resetForm() {
        formData = { 
            name: '', 
            code: '', 
            type: 'VAT', 
            rate: 0, 
            sales_account_id: '', 
            purchase_account_id: '', 
            description: '' 
        };
    }
</script>

<div class="space-y-6">
    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Tax Rates</h2>
            <p class="text-muted-foreground">Manage tax rates and their accounting mappings.</p>
        </div>
        <Dialog bind:open={open}>
            <DialogTrigger>
                <Button class="gap-2">
                    <Plus size={16} /> Add Tax Rate
                </Button>
            </DialogTrigger>
            <DialogContent class="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add Tax Rate</DialogTitle>
                </DialogHeader>
                <div class="grid gap-4 py-4">
                    <div class="grid grid-cols-2 gap-4">
                        <div class="grid gap-2">
                            <Label>Name</Label>
                            <Input bind:value={formData.name} placeholder="e.g. VAT 11%" required />
                        </div>
                        <div class="grid gap-2">
                            <Label>Code</Label>
                            <Input bind:value={formData.code} placeholder="e.g. PPN11" required />
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div class="grid gap-2">
                            <Label>Type</Label>
                             <select class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" bind:value={formData.type}>
                                <option value="VAT">VAT</option>
                                <option value="INCOME">Income Tax</option>
                                <option value="LUXURY">Luxury Tax</option>
                                <option value="WITHHOLD">Withholding</option>
                            </select>
                        </div>
                        <div class="grid gap-2">
                            <Label>Rate (%)</Label>
                            <div class="relative">
                                <Input type="number" step="0.1" bind:value={formData.rate} class="pl-3" required />
                                <div class="absolute right-3 top-2.5 text-muted-foreground">
                                    <Percent size={14} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="grid gap-2">
                        <Label>Sales Account (Output Tax)</Label>
                        <select class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" bind:value={formData.sales_account_id}>
                            <option value="" disabled>Select Liability Account</option>
                            {#each liabilityAccounts as acc}
                                <option value={acc.id}>{acc.code} - {acc.name}</option>
                            {/each}
                        </select>
                         <p class="text-[0.8rem] text-muted-foreground">Used for taxes collected from customers.</p>
                    </div>

                    <div class="grid gap-2">
                        <Label>Purchase Account (Input Tax)</Label>
                         <select class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" bind:value={formData.purchase_account_id}>
                            <option value="" disabled>Select Asset/Expense Account</option>
                            {#each assetExpenseAccounts as acc}
                                <option value={acc.id}>{acc.code} - {acc.name}</option>
                            {/each}
                        </select>
                        <p class="text-[0.8rem] text-muted-foreground">Used for taxes paid to vendors.</p>
                    </div>

                    <div class="grid gap-2">
                        <Label>Description</Label>
                        <Input bind:value={formData.description} placeholder="Optional description" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onclick={() => open = false}>Cancel</Button>
                    <Button onclick={handleSubmit} disabled={saving}>
                        {#if saving} <Loader2 class="mr-2 h-4 w-4 animate-spin" /> {/if}
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>

    <Card>
        <CardContent class="p-0">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Code</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead class="text-right">Rate</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead class="w-[100px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if loading}
                        <TableRow>
                            <TableCell colspan="6" class="h-24 text-center">
                                <Loader2 class="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                            </TableCell>
                        </TableRow>
                    {:else if taxes.length === 0}
                        <TableRow>
                            <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
                                No tax rates defined.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each taxes as tax}
                            <TableRow>
                                <TableCell class="font-mono font-medium">{tax.code}</TableCell>
                                <TableCell>{tax.name}</TableCell>
                                <TableCell>{tax.type}</TableCell>
                                <TableCell class="text-right">{tax.rate}%</TableCell>
                                <TableCell class="text-muted-foreground">{tax.description || '-'}</TableCell>
                                <TableCell>
                                    <Button variant="ghost" size="icon" class="text-destructive hover:bg-destructive/10" onclick={() => handleDelete(tax.id)}>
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

<script lang="ts">
    import { onMount } from 'svelte';
    import { adminService } from '$lib/services/admin';
    import type { Company } from '$lib/types';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Button } from '$lib/components/ui/button';
    import { Loader2, Search, Download, Edit, ArrowUpDown, Pause, Play } from 'lucide-svelte';
    import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '$lib/components/ui/dialog';
    import { toast } from 'svelte-sonner';

    let companies: Company[] = $state([]);
    let loading = $state(true);
    let error = $state('');
    let searchQuery = $state('');

    let selectedCompany: Company | null = $state(null);
    let showEditDialog = $state(false);
    let newPlan = $state('');

    // Sorting
    let sortField: keyof Company = $state('created_at');
    let sortAsc = $state(false);

    onMount(fetchCompanies);

    async function fetchCompanies() {
        try {
            companies = await adminService.listCompanies();
        } catch (err: unknown) {
            error = err instanceof Error ? err.message : 'Failed to load companies';
        } finally {
            loading = false;
        }
    }

    async function handleUpdatePlan() {
        if (!selectedCompany) return;
        try {
            await adminService.updatePlan(selectedCompany.id, newPlan);
            toast.success(`Plan updated for ${selectedCompany.name}`);
            showEditDialog = false;
            fetchCompanies();
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : 'Failed to update plan');
        }
    }

    async function handleSuspend(company: Company) {
        try {
            await adminService.suspendCompany(company.id);
            toast.success(`${company.name} has been suspended`);
            fetchCompanies();
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : 'Failed to suspend');
        }
    }

    async function handleActivate(company: Company) {
        try {
            await adminService.activateCompany(company.id);
            toast.success(`${company.name} has been activated`);
            fetchCompanies();
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : 'Failed to activate');
        }
    }

    function openEdit(company: Company) {
        selectedCompany = company;
        newPlan = company.plan || 'Starter';
        showEditDialog = true;
    }

    function toggleSort(field: keyof Company) {
        if (sortField === field) {
            sortAsc = !sortAsc;
        } else {
            sortField = field;
            sortAsc = true;
        }
    }

    function exportCSV() {
        const headers = ['Name', 'Email', 'Plan', 'Onboarded', 'Status', 'Created At'];
        const rows = filteredCompanies.map(c => [
            c.name,
            c.email || '',
            c.plan || 'Free Trial',
            c.onboarded ? 'Yes' : 'No',
            c.suspended_at ? 'Suspended' : 'Active',
            new Date(c.created_at).toLocaleDateString()
        ]);
        
        const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `companies-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Companies exported successfully');
    }

    const filteredCompanies = $derived(
        companies
            .filter(c => 
                c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                c.email?.toLowerCase().includes(searchQuery.toLowerCase())
            )
            .sort((a, b) => {
                const aVal = a[sortField];
                const bVal = b[sortField];
                if (aVal === undefined || aVal === null) return 1;
                if (bVal === undefined || bVal === null) return -1;
                const cmp = String(aVal).localeCompare(String(bVal));
                return sortAsc ? cmp : -cmp;
            })
    );

    function getPlanColor(plan: string) {
        switch (plan?.toLowerCase()) {
            case 'enterprise': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'pro': return 'bg-blue-100 text-blue-700 border-blue-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    }
</script>

<div class="space-y-6">
    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-3xl font-bold tracking-tight">Client Management</h1>
            <p class="text-muted-foreground">Manage all companies and their subscription plans.</p>
        </div>
        <Button onclick={exportCSV} variant="outline" class="gap-2">
            <Download size={16} />
            Export CSV
        </Button>
    </div>

    <div class="flex items-center gap-4">
        <div class="relative flex-1">
            <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input 
                type="text" 
                placeholder="Search companies or emails..." 
                bind:value={searchQuery}
                class="flex h-10 w-full rounded-md border border-input bg-background px-9 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
        </div>
        <Badge variant="outline" class="px-3 py-2">
            {filteredCompanies.length} companies
        </Badge>
    </div>

    {#if loading}
        <div class="flex h-64 items-center justify-center">
            <Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    {:else if error}
        <div class="rounded-md bg-destructive/15 p-4 text-center text-destructive">
            {error}
        </div>
    {:else}
        <div class="rounded-md border bg-card">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>
                            <button class="flex items-center gap-1 hover:text-foreground" onclick={() => toggleSort('name')}>
                                Company Name <ArrowUpDown size={14} />
                            </button>
                        </TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>
                            <button class="flex items-center gap-1 hover:text-foreground" onclick={() => toggleSort('plan')}>
                                Plan <ArrowUpDown size={14} />
                            </button>
                        </TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>
                            <button class="flex items-center gap-1 hover:text-foreground" onclick={() => toggleSort('created_at')}>
                                Created At <ArrowUpDown size={14} />
                            </button>
                        </TableHead>
                        <TableHead class="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#each filteredCompanies as company}
                        <TableRow class={company.suspended_at ? 'opacity-60 bg-red-50' : ''}>
                            <TableCell class="font-medium">{company.name}</TableCell>
                            <TableCell>{company.email || '-'}</TableCell>
                            <TableCell>
                                <Badge variant="outline" class={getPlanColor(company.plan)}>
                                    {company.plan || 'Free Trial'}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                {#if company.suspended_at}
                                    <Badge class="bg-red-100 text-red-700">Suspended</Badge>
                                {:else if company.onboarded}
                                    <Badge class="bg-green-100 text-green-700">Active</Badge>
                                {:else}
                                    <Badge class="bg-amber-100 text-amber-700">Pending</Badge>
                                {/if}
                            </TableCell>
                            <TableCell class="text-xs text-muted-foreground">
                                {new Date(company.created_at).toLocaleDateString()}
                            </TableCell>
                            <TableCell class="text-right">
                                <div class="flex items-center justify-end gap-1">
                                    <Button variant="ghost" size="icon" onclick={() => openEdit(company)} title="Edit Plan">
                                        <Edit size={16} />
                                    </Button>
                                    {#if company.suspended_at}
                                        <Button variant="ghost" size="icon" onclick={() => handleActivate(company)} title="Activate">
                                            <Play size={16} class="text-green-600" />
                                        </Button>
                                    {:else}
                                        <Button variant="ghost" size="icon" onclick={() => handleSuspend(company)} title="Suspend">
                                            <Pause size={16} class="text-red-600" />
                                        </Button>
                                    {/if}
                                </div>
                            </TableCell>
                        </TableRow>
                    {:else}
                        <TableRow>
                            <TableCell colspan={6} class="h-24 text-center text-muted-foreground">
                                No companies found.
                            </TableCell>
                        </TableRow>
                    {/each}
                </TableBody>
            </Table>
        </div>
    {/if}
</div>

<Dialog bind:open={showEditDialog}>
    <DialogContent>
        <DialogHeader>
            <DialogTitle>Update Subscription Plan</DialogTitle>
            <DialogDescription>
                Change the plan for <strong>{selectedCompany?.name}</strong>.
            </DialogDescription>
        </DialogHeader>
        
        <div class="py-4 space-y-4">
            <div class="space-y-2">
                <label for="plan-select" class="text-sm font-medium">Select Plan</label>
                <select 
                    id="plan-select"
                    bind:value={newPlan}
                    class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                    <option value="Starter">Starter</option>
                    <option value="Pro">Pro</option>
                    <option value="Enterprise">Enterprise</option>
                </select>
            </div>
        </div>

        <DialogFooter>
            <Button variant="outline" onclick={() => showEditDialog = false}>Cancel</Button>
            <Button onclick={handleUpdatePlan}>Save Changes</Button>
        </DialogFooter>
    </DialogContent>
</Dialog>

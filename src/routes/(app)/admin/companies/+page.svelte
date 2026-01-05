<script lang="ts">
    import { onMount } from 'svelte';
    import { adminService } from '$lib/services/admin';
    import type { Company } from '$lib/types';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Button } from '$lib/components/ui/button';
    import { Loader2, Search, Download, Edit, ArrowUpDown, Pause, Play, CheckCircle, XCircle } from 'lucide-svelte';
    import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '$lib/components/ui/dialog';
    import { Tabs, TabsList, TabsTrigger, TabsContent } from '$lib/components/ui/tabs';
    import { toast } from 'svelte-sonner';
	import Textarea from '$lib/components/ui/textarea/textarea.svelte';

    let companies: Company[] = $state([]);
    let loading = $state(true);
    let error = $state('');
    let searchQuery = $state('');
    let currentTab = $state('all');

    let selectedCompany: Company | null = $state(null);
    let showEditDialog = $state(false);
    let showVerifyDialog = $state(false);
    
    // Edit State
    let newPlan = $state('');

    // Verify State
    let rejectReason = $state('');
    let verifying = $state(false);

    // Sorting
    let sortField: keyof Company = $state('created_at');
    let sortAsc = $state(false);

    onMount(fetchCompanies);

    async function fetchCompanies() {
        try {
            loading = true;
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

    // --- Verification Handlers ---

    function openVerify(company: Company) {
        selectedCompany = company;
        rejectReason = '';
        showVerifyDialog = true;
    }

    async function approvePlan() {
        if (!selectedCompany) return;
        try {
            verifying = true;
            await adminService.approvePlan(selectedCompany.id);
            toast.success(`Plan upgrade approved for ${selectedCompany.name}`);
            showVerifyDialog = false;
            fetchCompanies();
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : 'Failed to approve plan');
        } finally {
            verifying = false;
        }
    }

    async function rejectPlan() {
        if (!selectedCompany) return;
        if (!rejectReason) {
            toast.error('Please provide a reason for rejection');
            return;
        }
        try {
            verifying = true;
            await adminService.rejectPlan(selectedCompany.id, rejectReason);
            toast.error(`Plan upgrade rejected for ${selectedCompany.name}`);
            showVerifyDialog = false;
            fetchCompanies();
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : 'Failed to reject plan');
        } finally {
            verifying = false;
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
        const headers = ['Name', 'Email', 'Plan', 'Plan Status', 'Onboarded', 'Status', 'Created At'];
        const rows = filteredCompanies.map(c => [
            c.name,
            c.email || '',
            c.plan || 'Free Trial',
            c.plan_status || 'ACTIVE',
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
            .filter(c => {
                const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                    c.email?.toLowerCase().includes(searchQuery.toLowerCase());
                
                if (currentTab === 'pending') {
                    return matchesSearch && c.plan_status === 'PENDING_VERIFICATION';
                }
                return matchesSearch;
            })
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

    <Tabs value="all" onValueChange={(v: string) => currentTab = v} class="w-full">
        <TabsList>
            <TabsTrigger value="all">All Companies</TabsTrigger>
            <TabsTrigger value="pending" class="relative">
                Pending Verification
                {#if companies.some(c => c.plan_status === 'PENDING_VERIFICATION')}
                    <span class="absolute -top-1 -right-1 flex h-3 w-3">
                        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                        <span class="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                    </span>
                {/if}
            </TabsTrigger>
        </TabsList>

        <TabsContent value="all" class="mt-4 space-y-4">
            <!-- Search & Table (Reused Logic via filteredCompanies) -->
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
                                    <TableCell class="font-medium">
                                        {company.name}
                                        {#if company.plan_status === 'PENDING_VERIFICATION'}
                                            <Badge variant="outline" class="ml-2 border-amber-500 text-amber-600 text-[10px] h-5">Verifying</Badge>
                                        {/if}
                                    </TableCell>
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
                                            {#if company.plan_status === 'PENDING_VERIFICATION'}
                                                <Button variant="default" size="sm" class="bg-amber-600 hover:bg-amber-700 h-8" onclick={() => openVerify(company)}>
                                                    Verify Plan
                                                </Button>
                                            {:else}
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
        </TabsContent>
        <TabsContent value="pending">
             <!-- Reuse the same list code or a filtered view, effectively handled by $derived filteredCompanies logic anyway due to reactive currentTab -->
             <!-- We just re-render the list inside this tab content for visual structure, though Svelte logic handles the filtering -->
             <!-- To avoid duplication code in this simple file, we can just use the same block, or just rely on the 'all' tab view with a filter if we want simpler HTML. 
                  But for Tabs UI correctness, let's copy the list block or move it to a component. 
                  For now, I'll just use the same rendering logic since 'filteredCompanies' updates based on 'currentTab'. 
                  Wait, TabsContent hides/shows based on value. So I need to duplicate the list HTML or use a component. 
                  I will duplicate for now for speed and expected behavior. -->
             
             {#if loading}
                <div class="flex h-64 items-center justify-center">
                    <Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            {:else if filteredCompanies.length === 0}
                <div class="flex flex-col items-center justify-center h-64 text-muted-foreground border rounded-md bg-card">
                    <CheckCircle class="h-12 w-12 mb-4 text-green-500" />
                    <p>No pending verifications found!</p>
                </div>
            {:else}
                <div class="rounded-md border bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Company Name</TableHead>
                                <TableHead>Requested Plan</TableHead>
                                <TableHead>Payment Ref</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead class="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {#each filteredCompanies as company}
                                <TableRow>
                                    <TableCell class="font-medium">{company.name}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline" class={getPlanColor(company.plan)}>
                                            {company.plan}
                                        </Badge>
                                    </TableCell>
                                    <TableCell class="font-mono text-xs">{company.payment_reference || 'N/A'}</TableCell>
                                    <TableCell class="text-xs text-muted-foreground">
                                        {new Date(company.updated_at).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell class="text-right">
                                        <Button variant="default" size="sm" class="bg-amber-600 hover:bg-amber-700" onclick={() => openVerify(company)}>
                                            Review Proof
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            {/each}
                        </TableBody>
                    </Table>
                </div>
            {/if}
        </TabsContent>
    </Tabs>
</div>

<!-- Edit Plan Dialog -->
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

<!-- Verify Payment Dialog -->
<Dialog bind:open={showVerifyDialog}>
    <DialogContent class="max-w-2xl">
        <DialogHeader>
            <DialogTitle>Verify Payment Proof</DialogTitle>
            <DialogDescription>
                Review payment details for <strong>{selectedCompany?.name}</strong>.
            </DialogDescription>
        </DialogHeader>

        {#if selectedCompany}
            <div class="grid grid-cols-2 gap-6 py-4">
                <div class="space-y-4">
                    <div class="rounded-lg border p-4 space-y-3 bg-muted/30">
                        <div>
                            <p class="text-xs font-medium text-muted-foreground uppercase">Current Plan (Requested)</p>
                            <div class="flex items-center gap-2 mt-1">
                                <Badge class={getPlanColor(selectedCompany.plan)}>{selectedCompany.plan}</Badge>
                            </div>
                        </div>
                        <div>
                            <p class="text-xs font-medium text-muted-foreground uppercase">Reference ID</p>
                            <p class="font-mono text-sm mt-1">{selectedCompany.payment_reference || 'No Reference Provided'}</p>
                        </div>
                        <div>
                            <p class="text-xs font-medium text-muted-foreground uppercase">Company Email</p>
                            <p class="text-sm mt-1">{selectedCompany.email}</p>
                        </div>
                    </div>

                    <div class="space-y-2">
                        <label for="reject-reason" class="text-sm font-medium">Rejection Reason (if rejecting)</label>
                        <Textarea 
                            id="reject-reason" 
                            placeholder="e.g., Invalid payment proof, amount incorrect..." 
                            bind:value={rejectReason}
                        />
                    </div>
                </div>

                <div class="space-y-2">
                    <p class="text-sm font-medium">Payment Proof Image</p>
                    <div class="rounded-lg border bg-muted/20 flex items-center justify-center min-h-[300px] relative overflow-hidden group">
                        {#if selectedCompany.payment_proof}
                            <!-- Using standard img tag for now, referencing the uploads route -->
                            <img 
                                src={selectedCompany.payment_proof.startsWith('http') ? selectedCompany.payment_proof : `/uploads/${selectedCompany.payment_proof}`} 
                                alt="Payment Proof" 
                                class="object-contain max-h-[400px] w-full"
                            />
                            <a 
                                href={selectedCompany.payment_proof.startsWith('http') ? selectedCompany.payment_proof : `/uploads/${selectedCompany.payment_proof}`} 
                                target="_blank"
                                class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white font-medium transition-opacity"
                            >
                                Open Original
                            </a>
                        {:else}
                            <div class="text-center p-4">
                                <XCircle class="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-50" />
                                <span class="text-muted-foreground text-sm">No proof verified</span>
                            </div>
                        {/if}
                    </div>
                </div>
            </div>
        {/if}

        <DialogFooter class="gap-2 sm:gap-0">
            <Button variant="destructive" onclick={rejectPlan} disabled={verifying}>
                Reject Upgrade
            </Button>
            <div class="flex-1"></div>
            <Button variant="outline" onclick={() => showVerifyDialog = false} disabled={verifying}>Cancel</Button>
            <Button class="bg-green-600 hover:bg-green-700" onclick={approvePlan} disabled={verifying}>
                <CheckCircle class="mr-2 h-4 w-4" />
                Approve & Activate
            </Button>
        </DialogFooter>
    </DialogContent>
</Dialog>

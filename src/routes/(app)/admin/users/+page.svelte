<script lang="ts">
    import { adminService, type PaginatedUsers } from '$lib/services/admin';
    import type { User } from '$lib/types';
    import { onMount } from 'svelte';
    import { Card, CardContent, CardHeader } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Input } from '$lib/components/ui/input';
    import { Button } from '$lib/components/ui/button';
    import { Badge } from '$lib/components/ui/badge';
    import { Search, Users, ChevronLeft, ChevronRight, Loader2, Download, ArrowUpDown, Eye } from 'lucide-svelte';
    import { toast } from 'svelte-sonner';
    import { authState } from '$lib/stores/auth.svelte';
    import { goto } from '$app/navigation';

    let loading = $state(true);
    let data = $state<PaginatedUsers | null>(null);
    let search = $state('');
    let page = $state(1);
    const pageSize = 20;

    // Sorting
    let sortField = $state('created_at');
    let sortAsc = $state(false);

    async function loadUsers() {
        loading = true;
        try {
            data = await adminService.listUsers(pageSize, (page - 1) * pageSize, search);
        } catch (e) {
            console.error('Failed to load users', e);
        } finally {
            loading = false;
        }
    }

    onMount(loadUsers);

    function handleSearch() {
        page = 1;
        loadUsers();
    }

    function nextPage() {
        if (data && page * pageSize < data.total) {
            page++;
            loadUsers();
        }
    }

    function prevPage() {
        if (page > 1) {
            page--;
            loadUsers();
        }
    }

    function toggleSort(field: string) {
        if (sortField === field) {
            sortAsc = !sortAsc;
        } else {
            sortField = field;
            sortAsc = true;
        }
    }

    function exportCSV() {
        if (!data || !data.items) return;
        const headers = ['Name', 'Email', 'Role', 'Status', 'Created At'];
        const rows = sortedItems.map((u: User) => [
            u.name,
            u.email,
            u.role,
            u.is_active ? 'Active' : 'Inactive',
            u.created_at ? new Date(u.created_at as string).toLocaleDateString() : '-'
        ]);
        
        const csv = [headers.join(','), ...rows.map((r: unknown[]) => r.join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `users-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Users exported successfully');
    }

    const sortedItems = $derived(
        (data?.items || []).slice().sort((a: User, b: User) => {
            const aVal = (a as any)[sortField];
            const bVal = (b as any)[sortField];
            if (aVal === undefined || aVal === null) return 1;
            if (bVal === undefined || bVal === null) return -1;
            const cmp = String(aVal).localeCompare(String(bVal));
            return sortAsc ? cmp : -cmp;
        })
    );

    function getRoleBadge(role: string) {
        switch (role) {
            case 'SUPER_ADMIN': return 'bg-red-100 text-red-700';
            case 'OWNER': return 'bg-purple-100 text-purple-700';
            case 'ADMIN': return 'bg-blue-100 text-blue-700';
            case 'ACCOUNTANT': return 'bg-green-100 text-green-700';
            case 'CASHIER': return 'bg-amber-100 text-amber-700';
            case 'VIEWER': return 'bg-slate-100 text-slate-700';
            default: return 'bg-slate-100 text-slate-700';
        }

    }

    async function handleImpersonate(user: User) {
        if (!confirm(`Are you sure you want to login as ${user.name}? This action will be logged.`)) return;
        
        try {
             // Backup current token first
            const currentToken = authState.token;
            if (currentToken) authState.adminToken = currentToken;

            // Get impersonation token
            const result = await adminService.impersonateUser(user.id);
            
            // Set new token (this will update authState.user internally if we handled it, 
            // but for now we just rely on page reload or token presence)
            authState.token = result.token;
            
            toast.success(`Logged in as ${user.name}`);
            
            // Redirect to dashboard (forcing reload to refresh user state)
            window.location.href = '/dashboard';
        } catch (e) {
            console.error('Impersonation failed', e);
            toast.error('Failed to impersonate user');
            // Clean up if failed
            authState.adminToken = null;
        }
    }
</script>

<div class="space-y-6">
    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">All Users</h2>
            <p class="text-muted-foreground">Platform-wide user directory</p>
        </div>
        <div class="flex items-center gap-3">
            <div class="flex items-center gap-2 text-muted-foreground">
                <Users size={20} />
                <span class="font-medium">{data?.total ?? 0} users</span>
            </div>
            <Button onclick={exportCSV} variant="outline" class="gap-2">
                <Download size={16} />
                Export CSV
            </Button>
        </div>
    </div>

    <Card>
        <CardHeader>
            <div class="flex items-center gap-4">
                <div class="relative flex-1">
                    <Search size={16} class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input 
                        placeholder="Search by name or email..." 
                        class="pl-9"
                        bind:value={search}
                        onkeydown={(e: KeyboardEvent) => e.key === 'Enter' && handleSearch()}
                    />
                </div>
                <Button onclick={handleSearch}>Search</Button>
            </div>
        </CardHeader>
        <CardContent>
            {#if loading}
                <div class="flex items-center justify-center py-12">
                    <Loader2 class="animate-spin" size={32} />
                </div>
            {:else if sortedItems.length}
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>
                                <button class="flex items-center gap-1 hover:text-foreground" onclick={() => toggleSort('name')}>
                                    Name <ArrowUpDown size={14} />
                                </button>
                            </TableHead>
                            <TableHead>
                                <button class="flex items-center gap-1 hover:text-foreground" onclick={() => toggleSort('email')}>
                                    Email <ArrowUpDown size={14} />
                                </button>
                            </TableHead>
                            <TableHead>
                                <button class="flex items-center gap-1 hover:text-foreground" onclick={() => toggleSort('role')}>
                                    Role <ArrowUpDown size={14} />
                                </button>
                            </TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>
                                <button class="flex items-center gap-1 hover:text-foreground" onclick={() => toggleSort('created_at')}>
                                    Created <ArrowUpDown size={14} />
                                </button>
                            </TableHead>
                            <TableHead class="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {#each sortedItems as user}
                            <TableRow>
                                <TableCell class="font-medium">{user.name}</TableCell>
                                <TableCell class="text-muted-foreground">{user.email}</TableCell>
                                <TableCell>
                                    <Badge class={getRoleBadge(user.role)}>{user.role}</Badge>
                                </TableCell>
                                <TableCell>
                                    {#if user.is_active}
                                        <Badge class="bg-green-100 text-green-700">Active</Badge>
                                    {:else}
                                        <Badge class="bg-red-100 text-red-700">Inactive</Badge>
                                    {/if}
                                </TableCell>
                                <TableCell class="text-muted-foreground text-sm">
                                    {user.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}
                                </TableCell>
                                <TableCell class="text-right">
                                    {#if user.role !== 'SUPER_ADMIN'}
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            class="h-8 w-8 text-muted-foreground hover:text-primary"
                                            title="Login as User"
                                            onclick={() => handleImpersonate(user)}
                                        >
                                            <Eye size={16} />
                                        </Button>
                                    {/if}
                                </TableCell>
                            </TableRow>
                        {/each}
                    </TableBody>
                </Table>

                <div class="flex items-center justify-between mt-4 pt-4 border-t">
                    <span class="text-sm text-muted-foreground">
                        Showing {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, data?.total || 0)} of {data?.total || 0}
                    </span>
                    <div class="flex items-center gap-2">
                        <Button variant="outline" size="sm" onclick={prevPage} disabled={page === 1}>
                            <ChevronLeft size={16} /> Prev
                        </Button>
                        <Button variant="outline" size="sm" onclick={nextPage} disabled={data ? page * pageSize >= data.total : true}>
                            Next <ChevronRight size={16} />
                        </Button>
                    </div>
                </div>
            {:else}
                <div class="text-center py-12 text-muted-foreground">
                    <Users size={48} class="mx-auto mb-4 opacity-20" />
                    <p>No users found</p>
                </div>
            {/if}
        </CardContent>
    </Card>
</div>

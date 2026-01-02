<script lang="ts">
	import { usersService } from '$lib/services/users';
	import type { User, CreateUserData, UserRole } from '$lib/types';
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { Button } from '$lib/components/ui/button';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from '$lib/components/ui/table';
	import {
		Dialog,
		DialogContent,
		DialogHeader,
		DialogTitle,
		DialogTrigger,
		DialogFooter
	} from '$lib/components/ui/dialog';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Badge } from '$lib/components/ui/badge';
	import { Loader2, Plus, Trash2, UserPlus, Users as UsersIcon } from 'lucide-svelte';
	import {
		Card,
		CardContent,
		CardHeader,
		CardTitle,
		CardDescription
	} from '$lib/components/ui/card';

    import DataTable from '$lib/components/ui/data-table/DataTable.svelte';
	import type { PaginatedResponse } from '$lib/types';

	let users: User[] = $state([]);
	let loading = $state(false);
	let createLoading = $state(false);
	let error = $state('');
    let success = $state('');
	let showCreateDialog = $state(false);

    let pageIndex = $state(1);
    let pageSize = $state(10);
    let total = $state(0);
    let search = $state('');

	let newUser: CreateUserData = $state({
		name: '',
		email: '',
		password: '',
		role: 'ACCOUNTANT'
	});

	onMount(loadUsers);

	async function loadUsers() {
		loading = true;
		error = '';
		try {
			const res = await usersService.list({ page: pageIndex, limit: pageSize, q: search });
            if (res.data && 'items' in res.data) {
                const paginated = res.data as PaginatedResponse<User>;
			    users = paginated.items || [];
                total = paginated.total;
            } else {
                users = (res.data as User[]) || [];
                total = users.length;
            }
		} catch (err: any) {
			error = err.message;
		} finally {
			loading = false;
		}
	}

    function handleTableChange(e: CustomEvent) {
        pageIndex = e.detail.page;
        pageSize = e.detail.limit;
        search = e.detail.search;
        loadUsers();
    }

	async function handleCreate() {
		createLoading = true;
		error = '';
		try {
			await usersService.create(newUser);
			await loadUsers();
			showCreateDialog = false;
			newUser = { name: '', email: '', password: '', role: 'ACCOUNTANT' };
            success = 'User created successfully';
            setTimeout(() => success = '', 3000);
		} catch (err: any) {
			error = err.message;
		} finally {
			createLoading = false;
		}
	}

	async function handleDelete(id: string) {
		if (!confirm('Are you sure you want to delete this user?')) return;
		try {
			await usersService.delete(id);
			await loadUsers();
             success = 'User deleted successfully';
            setTimeout(() => success = '', 3000);
		} catch (err) {
			error = (err as Error).message;
		}
	}

	function getRoleBadgeColor(role: string) {
		switch (role) {
			case 'OWNER':
				return 'destructive';
			case 'ADMIN':
				return 'default';
			case 'ACCOUNTANT':
				return 'secondary';
			default:
				return 'outline';
		}
	}
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight">User Management</h2>
			<p class="text-muted-foreground">Manage your team members and their permissions</p>
		</div>
		{#if $page.data.user?.role === 'ADMIN' || $page.data.user?.role === 'OWNER'}
		<Dialog bind:open={showCreateDialog}>
			<DialogTrigger class="inline-flex items-center justify-center rounded-md text-sm font-medium whitespace-nowrap ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">
				<UserPlus class="mr-2 h-4 w-4" />
				Add User
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Add New Team Member</DialogTitle>
				</DialogHeader>
				<div class="grid gap-4 py-4">
					<div class="grid gap-2">
						<Label htmlFor="name">Full Name</Label>
						<Input id="name" bind:value={newUser.name} placeholder="John Doe" />
					</div>
					<div class="grid gap-2">
						<Label htmlFor="email">Email Address</Label>
						<Input id="email" type="email" bind:value={newUser.email} placeholder="john@example.com" />
					</div>
					<div class="grid gap-2">
						<Label htmlFor="password">Password</Label>
						<Input id="password" type="password" bind:value={newUser.password} placeholder="Min. 8 characters" />
					</div>
					<div class="grid gap-2">
						<Label htmlFor="role">Role</Label>
						<select
							id="role"
							bind:value={newUser.role}
							class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
						>
							<option value="ADMIN">Admin</option>
							<option value="ACCOUNTANT">Accountant</option>
							<option value="VIEWER">Viewer</option>
						</select>
					</div>
				</div>
				<DialogFooter>
					<Button variant="outline" onclick={() => (showCreateDialog = false)}>Cancel</Button>
					<Button onclick={handleCreate} disabled={createLoading}>
						{#if createLoading}
							<Loader2 class="mr-2 h-4 w-4 animate-spin" />
						{/if}
						Save User
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
		{/if}
	</div>

    {#if success}
        <div class="bg-green-100 text-green-800 p-4 rounded-md mb-4 border border-green-200">
            {success}
        </div>
    {/if}

	{#if error}
		<div class="bg-destructive/15 text-destructive p-4 rounded-md mb-4 border border-destructive/20">
			{error}
		</div>
	{/if}

	<Card>
		<CardContent class="p-0 border-none shadow-none">
				<DataTable
					data={users}
					total={total}
					bind:page={pageIndex}
					bind:pageSize={pageSize}
					loading={loading}
					onchange={handleTableChange}
					searchPlaceholder="Search users..."
				>
					{#snippet header()}
						<TableRow>
							<TableHead>Name</TableHead>
							<TableHead>Email</TableHead>
							<TableHead>Role</TableHead>
							<TableHead>Status</TableHead>
							<TableHead class="text-right">Actions</TableHead>
						</TableRow>
					{/snippet}
					{#snippet row(item: User)}
						<TableRow>
							<TableCell class="font-medium">{item.name}</TableCell>
							<TableCell>{item.email}</TableCell>
							<TableCell>
								<Badge variant={getRoleBadgeColor(item.role)}>{item.role}</Badge>
							</TableCell>
							<TableCell>
								<Badge variant={item.is_active ? 'default' : 'outline'}>
									{item.is_active ? 'Active' : 'Inactive'}
								</Badge>
							</TableCell>
							<TableCell class="text-right">
								{#if item.role !== 'OWNER'}
									<Button
										variant="ghost"
										size="icon"
										class="text-destructive hover:text-destructive hover:bg-destructive/10"
										onclick={() => handleDelete(item.id)}
									>
										<Trash2 class="h-4 w-4" />
									</Button>
								{/if}
							</TableCell>
						</TableRow>
					{/snippet}
				</DataTable>
		</CardContent>
	</Card>
</div>

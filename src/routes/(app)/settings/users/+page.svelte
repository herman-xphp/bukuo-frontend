<script lang="ts">
	import { usersService, type UpdateUserData } from '$lib/services/users';
	import type { User, CreateUserData, UserRole } from '$lib/types';
	import { onMount } from 'svelte';
	import { user as currentUser } from '$lib/stores/auth';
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
		DialogFooter
	} from '$lib/components/ui/dialog';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Badge } from '$lib/components/ui/badge';
	import { Loader2, UserPlus, MoreHorizontal, Pencil, KeyRound, Trash2, UserCheck, UserX, Camera, Lock } from 'lucide-svelte';
	import { toast } from 'svelte-sonner';
	import ConfirmationModal from '$lib/components/ui/ConfirmationModal.svelte';
	import { Card, CardContent } from '$lib/components/ui/card';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import DataTable from '$lib/components/ui/data-table/DataTable.svelte';
	import type { PaginatedResponse } from '$lib/types';

	const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

	let users: User[] = $state([]);
	let loading = $state(false);
	let createLoading = $state(false);
	let editLoading = $state(false);
	let resetLoading = $state(false);

	// Dialog states
	let showCreateDialog = $state(false);
	let showEditDialog = $state(false);
	let showResetPasswordModal = $state(false);
	let showDeleteModal = $state(false);
	let showSetPinDialog = $state(false);
	let pinValue = $state('');
	let processingPin = $state(false);

	// Target user for actions
	let targetUser: User | null = $state(null);
	let deleting = $state(false);

	let pageIndex = $state(1);
	let pageSize = $state(10);
	let total = $state(0);
	let search = $state('');

	let newUser: CreateUserData = $state({
		name: '',
		email: '',
		password: '',
		role: 'ACCOUNTANT',
		profile_picture: ''
	});

	let editData: UpdateUserData = $state({
		name: '',
		role: 'ACCOUNTANT',
		is_active: true,
		profile_picture: ''
	});

	function getProfilePictureUrl(url: string | undefined) {
		if (!url) return null;
		if (url.startsWith('http')) return url;
		return `${API_URL}${url}`;
	}

	async function handleFileUpload(e: Event & { currentTarget: HTMLInputElement }, isEdit: boolean = false) {
		const files = e.currentTarget.files;
		if (!files || files.length === 0) return;
		const file = files[0];

		if (file.size > 2 * 1024 * 1024) {
			toast.error('File size too large. Max 2MB.');
			return;
		}

		const formData = new FormData();
		formData.append('file', file);
		const token = localStorage.getItem('token');

		try {
			const res = await fetch(`${API_URL}/api/upload`, {
				method: 'POST',
				headers: { Authorization: `Bearer ${token}` },
				body: formData
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || 'Upload failed');

			if (isEdit) {
				editData.profile_picture = data.url;
			} else {
				newUser.profile_picture = data.url;
			}
			toast.success('Image uploaded');
		} catch (err: any) {
			toast.error(err.message);
		}
	}

	onMount(loadUsers);

	async function loadUsers() {
		loading = true;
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
			toast.error(err.message);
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

	function openSetPinModal(u: User) {
		targetUser = u;
		pinValue = '';
		showSetPinDialog = true;
	}

	async function handleSetPin() {
		if (!targetUser || !pinValue) return;
		if (pinValue.length < 4 || pinValue.length > 6) {
			toast.error("PIN must be 4-6 digits");
			return;
		}

		processingPin = true;
		try {
			await usersService.setPin(targetUser.id, pinValue);
			toast.success('PIN updated successfully');
			showSetPinDialog = false;
			pinValue = '';
		} catch (err: any) {
			toast.error(err.message || 'Failed to set PIN');
		} finally {
			processingPin = false;
		}
	}

	async function handleCreate() {
		createLoading = true;
		try {
			await usersService.create(newUser);
			await loadUsers();
			showCreateDialog = false;
			newUser = { name: '', email: '', password: '', role: 'ACCOUNTANT' };
			toast.success('User created successfully');
		} catch (err: any) {
			toast.error(err.message);
		} finally {
			createLoading = false;
		}
	}

	function openEditDialog(u: User) {
		targetUser = u;
		editData = {
			name: u.name,
			role: u.role,
			is_active: u.is_active,
			profile_picture: u.profile_picture || ''
		};
		showEditDialog = true;
	}

	async function handleEdit() {
		if (!targetUser) return;
		editLoading = true;
		try {
			await usersService.update(targetUser.id, editData);
			await loadUsers();
			showEditDialog = false;
			toast.success('User updated successfully');
		} catch (err: any) {
			toast.error(err.message);
		} finally {
			editLoading = false;
		}
	}

	function openResetPasswordModal(u: User) {
		targetUser = u;
		showResetPasswordModal = true;
	}

	async function handleResetPassword() {
		if (!targetUser) return;
		resetLoading = true;
		try {
			const res = await usersService.resetPassword(targetUser.id);
			toast.success(`Password reset to: ${res.default_password}`);
			showResetPasswordModal = false;
		} catch (err: any) {
			toast.error(err.message);
		} finally {
			resetLoading = false;
		}
	}

	function openDeleteModal(u: User) {
		targetUser = u;
		showDeleteModal = true;
	}

	async function confirmDelete() {
		if (!targetUser) return;
		deleting = true;
		try {
			await usersService.delete(targetUser.id);
			toast.success('User deleted successfully');
			await loadUsers();
			showDeleteModal = false;
		} catch (err: any) {
			toast.error(err.message);
		} finally {
			deleting = false;
		}
	}

	function getRoleBadgeVariant(role: string): "default" | "secondary" | "destructive" | "outline" {
		switch (role) {
			case 'OWNER':
				return 'destructive';
			case 'ADMIN':
				return 'default';
			case 'CASHIER':
				return 'outline';
			default:
				return 'secondary';
		}
	}

	function getInitials(name: string) {
		return name
			.split(' ')
			.map((n) => n[0])
			.join('')
			.toUpperCase()
			.slice(0, 2);
	}


</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight">User Management</h2>
			<p class="text-muted-foreground">Manage your team members and their permissions</p>
		</div>
		<Button onclick={() => {
			newUser = { name: '', email: '', password: '', role: 'ACCOUNTANT', profile_picture: '' };
			showCreateDialog = true;
		}}>
			<UserPlus class="mr-2 h-4 w-4" />
			Add User
		</Button>
	</div>

	<Card>
		<CardContent class="p-0">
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
						<TableHead class="w-[300px]">User</TableHead>
						<TableHead>Role</TableHead>
						<TableHead>Status</TableHead>
						<TableHead class="text-right w-[100px]">Actions</TableHead>
					</TableRow>
				{/snippet}
				{#snippet row(item: User)}
					<TableRow>
						<TableCell>
							<div class="flex items-center gap-3">
								{#if item.profile_picture}
									<img 
										src={getProfilePictureUrl(item.profile_picture)} 
										alt={item.name}
										class="h-10 w-10 rounded-full object-cover"
									/>
								{:else}
									<div class="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">
										{getInitials(item.name)}
									</div>
								{/if}
								<div>
									<p class="font-medium">{item.name}</p>
									<p class="text-sm text-muted-foreground">{item.email}</p>
								</div>
							</div>
						</TableCell>
						<TableCell>
							<Badge variant={getRoleBadgeVariant(item.role)}>{item.role}</Badge>
						</TableCell>
						<TableCell>
							{#if item.is_active}
								<Badge variant="default" class="bg-green-500/20 text-green-700 border-green-300">
									<UserCheck class="mr-1 h-3 w-3" /> Active
								</Badge>
							{:else}
								<Badge variant="outline" class="text-muted-foreground">
									<UserX class="mr-1 h-3 w-3" /> Inactive
								</Badge>
							{/if}
						</TableCell>
						<TableCell class="text-right">
							{#if item.role !== 'OWNER'}
								<DropdownMenu.Root>
									<DropdownMenu.Trigger>
										<Button variant="ghost" size="icon" class="h-8 w-8">
											<MoreHorizontal class="h-4 w-4" />
										</Button>
									</DropdownMenu.Trigger>
									<DropdownMenu.Content align="end">
										<DropdownMenu.Item onclick={() => openEditDialog(item)} class="cursor-pointer">
											<Pencil class="mr-2 h-4 w-4" />
											Edit User
										</DropdownMenu.Item>
										<DropdownMenu.Item onclick={() => openSetPinModal(item)} class="cursor-pointer">
											<Lock class="mr-2 h-4 w-4" />
											Set PIN
										</DropdownMenu.Item>
										<DropdownMenu.Item onclick={() => openResetPasswordModal(item)} class="cursor-pointer">
											<KeyRound class="mr-2 h-4 w-4" />
											Reset Password
										</DropdownMenu.Item>
										<DropdownMenu.Separator />
										<DropdownMenu.Item onclick={() => openDeleteModal(item)} class="cursor-pointer text-destructive focus:text-destructive">
											<Trash2 class="mr-2 h-4 w-4" />
											Delete User
										</DropdownMenu.Item>
									</DropdownMenu.Content>
								</DropdownMenu.Root>
							{:else}
								<span class="text-xs text-muted-foreground">—</span>
							{/if}
						</TableCell>
					</TableRow>
				{/snippet}
			</DataTable>
		</CardContent>
	</Card>
</div>

<!-- Create User Dialog -->
<Dialog bind:open={showCreateDialog}>
	<DialogContent class="sm:max-w-[425px]">
		<DialogHeader>
			<DialogTitle>Add New Team Member</DialogTitle>
		</DialogHeader>
		<div class="grid gap-4 py-4">
			<div class="flex flex-col items-center gap-4 mb-2">
				<div class="relative group">
					<div class="h-24 w-24 rounded-full overflow-hidden bg-muted border-2 border-muted flex items-center justify-center">
						{#if newUser.profile_picture}
							<img src={getProfilePictureUrl(newUser.profile_picture)} alt="Preview" class="h-full w-full object-cover" />
						{:else}
							<UserPlus class="h-10 w-10 text-muted-foreground/50" />
						{/if}
					</div>
					<label 
						for="create-avatar" 
						class="absolute bottom-0 right-0 p-2 bg-primary text-primary-foreground rounded-full cursor-pointer hover:bg-primary/90 transition-colors shadow-sm"
					>
						<Camera class="h-4 w-4" />
						<span class="sr-only">Upload Photo</span>
					</label>
					<input 
						type="file" 
						id="create-avatar" 
						class="hidden" 
						accept="image/*"
						onchange={(e) => handleFileUpload(e, false)}
					/>
				</div>
			</div>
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
					class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
				>
					<option value="ADMIN">Admin</option>
					<option value="ACCOUNTANT">Accountant</option>
					<option value="CASHIER">Cashier</option>
					<option value="VIEWER">Viewer</option>
				</select>
			</div>
		</div>
		<DialogFooter>
			<Button variant="outline" onclick={() => showCreateDialog = false}>Cancel</Button>
			<Button onclick={handleCreate} disabled={createLoading}>
				{#if createLoading}
					<Loader2 class="mr-2 h-4 w-4 animate-spin" />
				{/if}
				Create User
			</Button>
		</DialogFooter>
	</DialogContent>
</Dialog>

<!-- Edit User Dialog -->
<Dialog bind:open={showEditDialog}>
	<DialogContent class="sm:max-w-[425px]">
		<DialogHeader>
			<DialogTitle>Edit User</DialogTitle>
		</DialogHeader>
		<div class="grid gap-4 py-4">
			<div class="flex flex-col items-center gap-4 mb-2">
				<div class="relative group">
					<div class="h-24 w-24 rounded-full overflow-hidden bg-muted border-2 border-muted flex items-center justify-center">
						{#if editData.profile_picture}
							<img src={getProfilePictureUrl(editData.profile_picture)} alt="Preview" class="h-full w-full object-cover" />
						{:else}
							<UserPlus class="h-10 w-10 text-muted-foreground/50" />
						{/if}
					</div>
					<label 
						for="edit-avatar" 
						class="absolute bottom-0 right-0 p-2 bg-primary text-primary-foreground rounded-full cursor-pointer hover:bg-primary/90 transition-colors shadow-sm"
					>
						<Camera class="h-4 w-4" />
						<span class="sr-only">Upload Photo</span>
					</label>
					<input 
						type="file" 
						id="edit-avatar" 
						class="hidden" 
						accept="image/*"
						onchange={(e) => handleFileUpload(e, true)}
					/>
				</div>
			</div>
			<div class="grid gap-2">
				<Label htmlFor="edit-name">Full Name</Label>
				<Input id="edit-name" bind:value={editData.name} placeholder="User name" />
			</div>
			<div class="grid gap-2">
				<Label htmlFor="edit-role">Role</Label>
				<select
					id="edit-role"
					bind:value={editData.role}
					class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
				>
					<option value="ADMIN">Admin</option>
					<option value="ACCOUNTANT">Accountant</option>
					<option value="CASHIER">Cashier</option>
					<option value="VIEWER">Viewer</option>
				</select>
			</div>
			<div class="flex items-center gap-2">
				<input 
					type="checkbox" 
					id="edit-active" 
					bind:checked={editData.is_active}
					class="h-4 w-4 rounded border-input"
				/>
				<Label htmlFor="edit-active">Active</Label>
			</div>
		</div>
		<DialogFooter>
			<Button variant="outline" onclick={() => showEditDialog = false}>Cancel</Button>
			<Button onclick={handleEdit} disabled={editLoading}>
				{#if editLoading}
					<Loader2 class="mr-2 h-4 w-4 animate-spin" />
				{/if}
				Save Changes
			</Button>
		</DialogFooter>
	</DialogContent>
</Dialog>

<!-- Reset Password Confirmation -->
<ConfirmationModal
	bind:open={showResetPasswordModal}
	title="Reset Password"
	description={`Are you sure you want to reset the password for ${targetUser?.name}? Their password will be set to the default: P@ssw0rd123`}
	confirmText="Reset Password"
	variant="default"
	loading={resetLoading}
	onConfirm={handleResetPassword}
/>

<!-- Delete Confirmation -->
<ConfirmationModal
	bind:open={showDeleteModal}
	title="Delete User"
	description={`Are you sure you want to delete ${targetUser?.name}? This action cannot be undone.`}
	confirmText="Delete"
	variant="destructive"
	loading={deleting}
	onConfirm={confirmDelete}
/>

<!-- Set PIN Dialog -->
<Dialog bind:open={showSetPinDialog}>
	<DialogContent>
		<DialogHeader>
			<DialogTitle>Set POS PIN for {targetUser?.name}</DialogTitle>
            <div class="text-sm text-muted-foreground">Setup numeric PIN for Lock Screen access.</div>
		</DialogHeader>
		<div class="grid gap-4 py-4">
			<div class="grid gap-2">
				<Label htmlFor="pin_input">New PIN (4-6 digits)</Label>
				<Input id="pin_input" type="text" inputmode="numeric" pattern="\d*" bind:value={pinValue} maxlength={6} placeholder="123456" />
			</div>
		</div>
		<DialogFooter>
			<Button variant="outline" onclick={() => (showSetPinDialog = false)} disabled={processingPin}>Cancel</Button>
			<Button onclick={handleSetPin} disabled={processingPin || pinValue.length < 4}>
				{#if processingPin}
					<Loader2 class="mr-2 h-4 w-4 animate-spin" />
				{/if}
				Set PIN
			</Button>
		</DialogFooter>
	</DialogContent>
</Dialog>

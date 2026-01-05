<script lang="ts">
	import { payrollService, type Department } from '$lib/services/payroll';
	import { onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import {
		Card,
		CardContent,
		CardHeader,
		CardTitle,
		CardDescription
	} from '$lib/components/ui/card';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from '$lib/components/ui/table';
	import { Loader2, Briefcase, Plus, Pencil, Trash2, Save, X } from 'lucide-svelte';

	let names: Department[] = $state([]);
	let loading = $state(true);
	let error = $state('');
	
	let isEditing = $state(false);
	let editingId = $state('');
	let formData = $state({
		name: '',
		description: ''
	});
	let formLoading = $state(false);

	onMount(async () => {
		await loadNames();
	});

	async function loadNames() {
		loading = true;
		error = '';
		try {
			const res = await payrollService.listDepartments();
			console.log('Departments API Response:', res);
			console.log('res.data type:', typeof res.data, 'isArray:', Array.isArray(res.data));
			names = Array.isArray(res.data) ? res.data : [];
			console.log('Departments loaded:', names.length, names);
		} catch (err: any) {
			console.error('Failed to load departments:', err);
			error = err.message || 'Failed to load departments';
			names = []; // Ensure names is always an array
		} finally {
			loading = false;
		}
	}

	function startEdit(jt?: Department) {
		if (jt) {
			editingId = jt.id;
			formData = { name: jt.name, description: jt.description || '' };
			isEditing = true;
		} else {
			editingId = '';
			formData = { name: '', description: '' };
			isEditing = true;
		}
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();
		formLoading = true;
		try {
			if (editingId) {
				await payrollService.updateDepartment(editingId, formData);
			} else {
				await payrollService.createDepartment(formData);
			}
			await loadNames();
			isEditing = false;
		} catch (err: any) {
			error = err.message || 'Failed to save department';
		} finally {
			formLoading = false;
		}
	}

	async function handleDelete(id: string) {
		if (!confirm('Are you sure you want to delete this department?')) return;
		
		try {
			await payrollService.deleteDepartment(id);
			await loadNames();
		} catch (err: any) {
			error = err.message || 'Failed to delete department';
		}
	}
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight flex items-center gap-2">
				<Briefcase class="h-8 w-8" />
				Departments
			</h2>
			<p class="text-muted-foreground">Manage job positions and names for your organization</p>
		</div>
		<Button onclick={() => startEdit()}>
			<Plus class="mr-2 h-4 w-4" />
			Add Department
		</Button>
	</div>

	{#if error}
		<div class="bg-destructive/15 text-destructive rounded-md p-4">
			{error}
		</div>
	{/if}

	<div class="grid gap-6 md:grid-cols-3">
		<!-- List Table -->
		<Card class="md:col-span-2">
			<CardHeader>
				<CardTitle>All Departments</CardTitle>
				<CardDescription>
					Total {names.length} names available
				</CardDescription>
			</CardHeader>
			<CardContent>
				{#if loading}
					<div class="flex justify-center py-12">
						<Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
					</div>
				{:else if names.length === 0}
					<div class="text-muted-foreground py-12 text-center flex flex-col items-center gap-2">
						<Briefcase class="h-12 w-12 opacity-50" />
						<p>No departments found. Create one to get started.</p>
					</div>
				{:else}
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Name</TableHead>
								<TableHead>Description</TableHead>
								<TableHead class="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{#each names as jt}
								<TableRow>
									<TableCell class="font-medium">{jt.name}</TableCell>
									<TableCell class="text-muted-foreground">{jt.description || '-'}</TableCell>
									<TableCell class="text-right">
										<div class="flex justify-end gap-2">
											<Button variant="ghost" size="icon" onclick={() => startEdit(jt)}>
												<Pencil size={16} />
											</Button>
											<Button variant="ghost" size="icon" class="text-destructive hover:text-destructive" onclick={() => handleDelete(jt.id)}>
												<Trash2 size={16} />
											</Button>
										</div>
									</TableCell>
								</TableRow>
							{/each}
						</TableBody>
					</Table>
				{/if}
			</CardContent>
		</Card>

		<!-- Form Side -->
		{#if isEditing}
			<Card>
				<CardHeader>
					<CardTitle>{editingId ? 'Edit' : 'New'} Department</CardTitle>
					<CardDescription>Enter department details</CardDescription>
				</CardHeader>
				<CardContent>
					<form onsubmit={handleSubmit} class="space-y-4">
						<div class="space-y-2">
							<Label htmlFor="name">Name *</Label>
							<Input id="name" bind:value={formData.name} required placeholder="e.g. Software Engineer" />
						</div>
						<div class="space-y-2">
							<Label htmlFor="description">Description</Label>
							<textarea
								id="description"
								bind:value={formData.description}
								class="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[100px] w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
								placeholder="Describe the job role..."
							></textarea>
						</div>
						<div class="flex justify-end gap-2 pt-4">
							<Button type="button" variant="ghost" onclick={() => (isEditing = false)}>
								<X class="mr-2 h-4 w-4" />
								Cancel
							</Button>
							<Button type="submit" disabled={formLoading}>
								{#if formLoading}
									<Loader2 class="mr-2 h-4 w-4 animate-spin" />
									Saving...
								{:else}
									<Save class="mr-2 h-4 w-4" />
									Save
								{/if}
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>
		{:else}
			<div class="hidden md:flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-12 text-center text-muted-foreground">
				<Briefcase class="h-12 w-12 mb-4 opacity-20" />
				<p>Select a department to edit or click the button to create a new one.</p>
			</div>
		{/if}
	</div>
</div>

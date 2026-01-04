<script lang="ts">
	import { onMount } from 'svelte';
	import { commonService } from '$lib/services/modules';
	import type { Discount } from '$lib/types';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
	import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
	import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '$lib/components/ui/dialog';
	import { Plus, Trash2, Tag, Percent, Calendar } from 'lucide-svelte';
	import { toast } from 'svelte-sonner';

	let discounts: Discount[] = [];
	let loading = false;
	let open = false;

	// Form
	let formData: Partial<Discount> = {
		name: '',
		code: '',
		type: 'PERCENTAGE',
		value: 0,
		min_purchase_amount: 0,
		is_active: true
	};
	let editingId: string | null = null;

	onMount(() => {
		loadData();
	});

	async function loadData() {
		loading = true;
		try {
			const res = await commonService.discounts.list();
			discounts = res.data || [];
		} catch (error) {
			console.error(error);
			toast.error('Failed to load discounts');
		} finally {
			loading = false;
		}
	}

	function resetForm() {
		formData = { name: '', code: '', type: 'PERCENTAGE', value: 0, min_purchase_amount: 0, is_active: true };
		editingId = null;
		open = false;
	}

	function handleEdit(discount: Discount) {
		formData = { ...discount };
		editingId = discount.id;
		open = true;
	}

	async function handleSubmit() {
		try {
			if (editingId) {
				await commonService.discounts.update(editingId, formData);
				toast.success('Discount updated successfully');
			} else {
				await commonService.discounts.create(formData);
				toast.success('Discount created successfully');
			}
			resetForm();
			loadData();
		} catch (error) {
			console.error(error);
			toast.error(editingId ? 'Failed to update discount' : 'Failed to create discount');
		}
	}

	async function handleDelete(id: string) {
		if (!confirm('Are you sure you want to delete this discount?')) return;
		try {
			await commonService.discounts.delete(id);
			toast.success('Discount deleted successfully');
			loadData();
		} catch (error) {
			console.error(error);
			toast.error('Failed to delete discount');
		}
	}

	function formatCurrency(amount: number) {
		return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount);
	}
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight">Discounts</h2>
			<p class="text-muted-foreground">Manage your predefined sales discounts and promotions.</p>
		</div>
		<Dialog bind:open>
			<DialogTrigger class="inline-flex items-center justify-center rounded-md text-sm font-medium whitespace-nowrap ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">
				<Plus class="mr-2 h-4 w-4" />
				Add Discount
			</DialogTrigger>
			<DialogContent class="sm:max-w-[500px]">
				<DialogHeader>
					<DialogTitle>{editingId ? 'Edit Discount' : 'Add New Discount'}</DialogTitle>
				</DialogHeader>
				<div class="grid gap-4 py-4">
					<div class="grid grid-cols-2 gap-4">
						<div class="space-y-2">
							<Label htmlFor="name">Name</Label>
							<Input id="name" bind:value={formData.name} placeholder="e.g. Flash Sale 9.9" />
						</div>
						<div class="space-y-2">
							<Label htmlFor="code">Code</Label>
							<Input id="code" bind:value={formData.code} placeholder="e.g. FLASH99" />
						</div>
					</div>

					<div class="grid grid-cols-2 gap-4">
						<div class="space-y-2">
							<Label htmlFor="type">Type</Label>
							<select
								id="type"
								bind:value={formData.type}
								class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
							>
								<option value="PERCENTAGE">Percentage (%)</option>
								<option value="FIXED">Fixed Amount (Rp)</option>
							</select>
						</div>
						<div class="space-y-2">
							<Label htmlFor="value">Value</Label>
							<Input type="number" id="value" bind:value={formData.value} step="0.01" />
						</div>
					</div>

					<div class="space-y-2">
						<Label htmlFor="min_purchase">Min. Purchase Amount</Label>
						<Input type="number" id="min_purchase" bind:value={formData.min_purchase_amount} />
					</div>
					
					<!-- Start/End Date inputs could be added here later if needed -->
				</div>
				<div class="flex justify-end">
					<Button on:click={handleSubmit}>{editingId ? 'Update Discount' : 'Save Discount'}</Button>
				</div>
			</DialogContent>
		</Dialog>
	</div>

	<Card>
		<CardHeader>
			<CardTitle>Active Discounts</CardTitle>
			<CardDescription>List of all available discounts.</CardDescription>
		</CardHeader>
		<CardContent>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Code</TableHead>
						<TableHead>Name</TableHead>
						<TableHead>Type</TableHead>
						<TableHead>Value</TableHead>
						<TableHead>Min. Purchase</TableHead>
						<TableHead>Preview</TableHead>
						<TableHead class="text-right">Action</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{#if discounts.length === 0}
						<TableRow>
							<TableCell colspan="7" class="text-center text-muted-foreground py-8">
								No discounts found. Create one to get started.
							</TableCell>
						</TableRow>
					{/if}
					{#each discounts as discount}
						<TableRow>
							<TableCell class="font-medium">
								<div class="flex items-center gap-2">
									<Tag class="h-4 w-4 text-muted-foreground" />
									{discount.code}
								</div>
							</TableCell>
							<TableCell>{discount.name}</TableCell>
							<TableCell>
								<span class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary text-primary-foreground hover:bg-primary/80">
									{discount.type}
								</span>
							</TableCell>
							<TableCell>
								{#if discount.type === 'PERCENTAGE'}
									{discount.value}%
								{:else}
									{formatCurrency(discount.value)}
								{/if}
							</TableCell>
							<TableCell>{formatCurrency(discount.min_purchase_amount)}</TableCell>
							<TableCell class="text-muted-foreground text-xs">
								{#if discount.type === 'PERCENTAGE'}
									Disc {discount.value}% off
								{:else}
									Cut {formatCurrency(discount.value)}
								{/if}
							</TableCell>
							<TableCell class="text-right">
								<Button variant="ghost" size="icon" on:click={() => handleEdit(discount)}>
									<Tag class="h-4 w-4 text-primary" />
								</Button>
								<Button variant="ghost" size="icon" on:click={() => handleDelete(discount.id)}>
									<Trash2 class="h-4 w-4 text-destructive" />
								</Button>
							</TableCell>
						</TableRow>
					{/each}
				</TableBody>
			</Table>
		</CardContent>
	</Card>
</div>

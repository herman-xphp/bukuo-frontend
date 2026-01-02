<script lang="ts">
	import { accountsService } from '$lib/services/accounts';
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from '$lib/components/ui/table';
	import {
		Card,
		CardContent,
		CardHeader,
		CardTitle,
		CardDescription
	} from '$lib/components/ui/card';
	import { Loader2, Plus, X } from 'lucide-svelte';
	import type { Account, PaginatedResponse } from '$lib/types';
	import DataTable from '$lib/components/ui/data-table/DataTable.svelte';

	let accounts = $state<Account[]>([]);
	let loading = $state(true);
	let error = $state('');

    // Pagination State
    let pageIndex = $state(1);
    let pageSize = $state(10);
    let total = $state(0);
    let search = $state('');

	// Modal & Form State
	let showAddModal = $state(false);
	let saving = $state(false);
	let newAccount = $state<Omit<Account, 'id'>>({
		code: '',
		name: '',
		type: 'ASSET',
		is_postable: true
	});

	async function fetchAccounts() {
		loading = true;
		try {
			const res = await accountsService.list({ page: pageIndex, limit: pageSize, q: search });
            if (res.data && 'items' in res.data) {
                const paginated = res.data as PaginatedResponse<Account>;
			    accounts = paginated.items || [];
                total = paginated.total;
            } else {
                accounts = (res.data as Account[]) || [];
                total = accounts.length;
            }
		} catch (err: any) {
			error = err.message;
		} finally {
			loading = false;
		}
	}

    function handleTableChange(details: { page: number, limit: number, search: string }) {
        pageIndex = details.page;
        pageSize = details.limit;
        search = details.search;
        fetchAccounts();
    }

	onMount(fetchAccounts);

	async function saveAccount() {
		saving = true;
		try {
			await accountsService.create(newAccount);
			showAddModal = false;
			newAccount = {
				code: '',
				name: '',
				type: 'ASSET',
				is_postable: true
			};
			await fetchAccounts();
		} catch (err: any) {
			alert(err.message || 'Failed to save account');
		} finally {
			saving = false;
		}
	}

	const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
</script>

<div class="relative space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight">Chart of Accounts</h2>
			<p class="text-muted-foreground">Manage your financial accounts structure</p>
		</div>
		<div class="flex gap-2">
			<Button
				variant="outline"
				class="gap-2"
				onclick={() => window.open('http://localhost:8080/api/opening-balance/template', '_blank')}
			>
				Download Template
			</Button>
			{#if $page.data.user?.role !== 'VIEWER'}
			<Button class="gap-2" onclick={() => (showAddModal = true)}>
				<Plus size={16} /> Add Account
			</Button>
			{/if}
		</div>
	</div>

	<Card>
		<CardHeader>
			<CardTitle>Accounts</CardTitle>
			<CardDescription>A list of all accounts in your organization.</CardDescription>
		</CardHeader>
		<CardContent>
			{#if error}
				<div class="bg-destructive/15 text-destructive rounded-md p-4 text-center">
					{error}
				</div>
			{:else}
				<DataTable
					data={accounts}
					total={total}
					bind:page={pageIndex}
					bind:pageSize={pageSize}
					loading={loading}
					onchange={handleTableChange}
					searchPlaceholder="Search accounts..."
				>
					{#snippet header()}
						<TableRow>
							<TableHead class="w-[100px]">Code</TableHead>
							<TableHead>Name</TableHead>
							<TableHead>Type</TableHead>
							<TableHead class="text-right">Balance</TableHead>
						</TableRow>
					{/snippet}
					{#snippet row(item: Account)}
						<TableRow>
							<TableCell class="font-mono font-medium">{item.code}</TableCell>
							<TableCell>{item.name}</TableCell>
							<TableCell>
								<span
									class="focus:ring-ring bg-secondary text-secondary-foreground hover:bg-secondary/80 inline-flex items-center rounded-full border border-transparent px-2.5 py-0.5 text-xs font-semibold capitalize transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none"
								>
									{item.type.toLowerCase()}
								</span>
							</TableCell>
							<TableCell class="text-right font-mono">
								{currencyFormatter.format(parseFloat(String(item.balance)) || 0)}
							</TableCell>
						</TableRow>
					{/snippet}
				</DataTable>
			{/if}
		</CardContent>
	</Card>

	{#if showAddModal}
		<div
			class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 transition-opacity"
		>
			<Card class="w-full max-w-md shadow-xl lg:max-w-lg">
				<CardHeader class="flex flex-row items-center justify-between pb-2">
					<div>
						<CardTitle>Add New Account</CardTitle>
						<CardDescription>Create a new account in your Chart of Accounts.</CardDescription>
					</div>
					<Button variant="ghost" size="icon" onclick={() => (showAddModal = false)}>
						<X size={20} />
					</Button>
				</CardHeader>
				<CardContent>
					<form
						class="space-y-4"
						onsubmit={(e) => {
							e.preventDefault();
							saveAccount();
						}}
					>
						<div class="grid grid-cols-2 gap-4">
							<div class="space-y-2">
								<Label htmlFor="code">Account Code</Label>
								<Input id="code" placeholder="e.g. 1-1001" bind:value={newAccount.code} required />
							</div>
							<div class="space-y-2">
								<Label htmlFor="type">Account Type</Label>
								<select
									id="type"
									class="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
									bind:value={newAccount.type}
								>
									<option value="ASSET">Asset</option>
									<option value="LIABILITY">Liability</option>
									<option value="EQUITY">Equity</option>
									<option value="REVENUE">Revenue</option>
									<option value="EXPENSE">Expense</option>
								</select>
							</div>
						</div>
						<div class="space-y-2">
							<Label htmlFor="name">Account Name</Label>
							<Input id="name" placeholder="e.g. Bank BCA" bind:value={newAccount.name} required />
						</div>
						<div class="flex items-center space-x-2 py-2">
							<input
								type="checkbox"
								id="is_postable"
								class="accent-primary h-4 w-4"
								bind:checked={newAccount.is_postable}
							/>
							<Label htmlFor="is_postable">Postable (Can receive journal entries)</Label>
						</div>

						<div class="flex justify-end gap-3 pt-4">
							<Button variant="outline" type="button" onclick={() => (showAddModal = false)}>
								Cancel
							</Button>
							<Button type="submit" disabled={saving}>
								{#if saving}
									<Loader2 class="mr-2 h-4 w-4 animate-spin" />
									Saving...
								{:else}
									Save Account
								{/if}
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>
		</div>
	{/if}
</div>

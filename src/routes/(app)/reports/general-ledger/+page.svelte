<script lang="ts">
	import { reportsService } from '$lib/services/reports';
	import { accountsService } from '$lib/services/accounts';
	import { onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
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
	import { Loader2, BookOpen, Search } from 'lucide-svelte';

	interface Account {
		id: string;
		code: string;
		name: string;
		type: string;
	}

	interface LedgerEntry {
		date: string;
		entry_number: string;
		description: string;
		debit: number;
		credit: number;
		balance: number;
	}

	interface GeneralLedgerData {
		account_id: string;
		account_code: string;
		account_name: string;
		start_date: string;
		end_date: string;
		opening_balance: number;
		entries: LedgerEntry[];
		closing_balance: number;
	}

	let accounts: Account[] = $state([]);
	let selectedAccountId = $state('');
	let startDate = $state('');
	let endDate = $state('');
	let reportData: GeneralLedgerData | null = $state(null);
	let loading = $state(false);
	let loadingAccounts = $state(true);
	let error = $state('');

	const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
	const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

	// Set default date range to current month
	onMount(async () => {
		const now = new Date();
		const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
		const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
		
		startDate = firstDay.toISOString().split('T')[0];
		endDate = lastDay.toISOString().split('T')[0];

		try {
			const res = await accountsService.list();
			const data = res.data as any;
			accounts = Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []);
		} catch (err) {
			console.error('Failed to load accounts:', err);
		} finally {
			loadingAccounts = false;
		}
	});

	async function loadReport() {
		if (!selectedAccountId || !startDate || !endDate) {
			error = 'Please select an account and date range';
			return;
		}
		loading = true;
		error = '';
		reportData = null;
		try {
			const res = await reportsService.generalLedger(selectedAccountId, startDate, endDate);
			const payload = res.data as any;
			reportData = payload || null;
		} catch (err: any) {
			console.error(err);
			error = err.message || 'Failed to load report';
		} finally {
			loading = false;
		}
	}

	function formatDate(dateStr: string): string {
		try {
			return dateFormatter.format(new Date(dateStr));
		} catch {
			return dateStr;
		}
	}

	function formatAmount(amount: number): string {
		if (amount === 0) return '-';
		return currencyFormatter.format(amount);
	}
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight flex items-center gap-2">
				<BookOpen class="h-8 w-8" />
				General Ledger
			</h2>
			<p class="text-muted-foreground">View transaction history for a specific account (Buku Besar)</p>
		</div>
	</div>

	<!-- Filters -->
	<Card>
		<CardHeader>
			<CardTitle class="text-lg">Report Filters</CardTitle>
			<CardDescription>Select an account and date range to generate the ledger report</CardDescription>
		</CardHeader>
		<CardContent>
			<div class="flex flex-wrap items-end gap-4">
				<div class="flex-1 min-w-[200px]">
					<label for="accountSelect" class="text-sm font-medium mb-2 block">Account</label>
					{#if loadingAccounts}
						<div class="flex items-center gap-2 h-10 text-muted-foreground">
							<Loader2 class="h-4 w-4 animate-spin" />
							Loading accounts...
						</div>
					{:else}
						<select
							id="accountSelect"
							bind:value={selectedAccountId}
							class="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
						>
							<option value="">Select an account...</option>
							{#each accounts as account}
								<option value={account.id}>{account.code} - {account.name}</option>
							{/each}
						</select>
					{/if}
				</div>
				<div class="min-w-[150px]">
					<label for="startDate" class="text-sm font-medium mb-2 block">Start Date</label>
					<input
						id="startDate"
						type="date"
						bind:value={startDate}
						class="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					/>
				</div>
				<div class="min-w-[150px]">
					<label for="endDate" class="text-sm font-medium mb-2 block">End Date</label>
					<input
						id="endDate"
						type="date"
						bind:value={endDate}
						class="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					/>
				</div>
				<Button on:click={loadReport} disabled={loading || !selectedAccountId}>
					{#if loading}
						<Loader2 class="mr-2 h-4 w-4 animate-spin" />
					{:else}
						<Search class="mr-2 h-4 w-4" />
					{/if}
					Run Report
				</Button>
			</div>
		</CardContent>
	</Card>

	<!-- Report Results -->
	{#if error}
		<Card>
			<CardContent class="pt-6">
				<div class="bg-destructive/15 text-destructive rounded-md p-4 text-center">
					{error}
				</div>
			</CardContent>
		</Card>
	{:else if loading}
		<Card>
			<CardContent class="pt-6">
				<div class="flex justify-center py-12">
					<Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
				</div>
			</CardContent>
		</Card>
	{:else if reportData}
		<Card>
			<CardHeader>
				<CardTitle>
					{reportData.account_code} - {reportData.account_name}
				</CardTitle>
				<CardDescription>
					Period: {formatDate(reportData.start_date)} to {formatDate(reportData.end_date)}
				</CardDescription>
			</CardHeader>
			<CardContent>
				{#if !reportData.entries || reportData.entries.length === 0}
					<div class="text-muted-foreground py-12 text-center">
						No transactions found for this account in the selected period.
					</div>
				{:else}
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead class="w-[120px]">Date</TableHead>
								<TableHead class="w-[120px]">Entry No.</TableHead>
								<TableHead>Description</TableHead>
								<TableHead class="text-right w-[150px]">Debit</TableHead>
								<TableHead class="text-right w-[150px]">Credit</TableHead>
								<TableHead class="text-right w-[150px]">Balance</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							<!-- Opening Balance Row -->
							<TableRow class="bg-muted/30">
								<TableCell colspan="5" class="font-medium">Opening Balance</TableCell>
								<TableCell class="text-right font-mono font-medium">
									{currencyFormatter.format(reportData.opening_balance || 0)}
								</TableCell>
							</TableRow>
							
							<!-- Transaction Rows -->
							{#each reportData.entries as entry}
								<TableRow>
									<TableCell class="font-mono text-sm">{formatDate(entry.date)}</TableCell>
									<TableCell class="font-mono text-sm">{entry.entry_number}</TableCell>
									<TableCell>{entry.description || '-'}</TableCell>
									<TableCell class="text-right font-mono">
										{formatAmount(parseFloat(String(entry.debit)) || 0)}
									</TableCell>
									<TableCell class="text-right font-mono">
										{formatAmount(parseFloat(String(entry.credit)) || 0)}
									</TableCell>
									<TableCell class="text-right font-mono font-medium">
										{currencyFormatter.format(parseFloat(String(entry.balance)) || 0)}
									</TableCell>
								</TableRow>
							{/each}
							
							<!-- Closing Balance Row -->
							<TableRow class="bg-muted/50 font-bold">
								<TableCell colspan="5">Closing Balance</TableCell>
								<TableCell class="text-right font-mono">
									{currencyFormatter.format(reportData.closing_balance || 0)}
								</TableCell>
							</TableRow>
						</TableBody>
					</Table>
				{/if}
			</CardContent>
		</Card>
	{:else}
		<Card>
			<CardContent class="pt-6">
				<div class="text-muted-foreground py-12 text-center flex flex-col items-center gap-2">
					<BookOpen class="h-12 w-12 opacity-50" />
					<p>Select an account and date range, then click "Run Report" to view the ledger.</p>
				</div>
			</CardContent>
		</Card>
	{/if}
</div>

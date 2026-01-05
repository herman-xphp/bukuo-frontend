<script lang="ts">
	import { reportsService } from '$lib/services/reports';
	import { periodsService } from '$lib/services/periods';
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
	import { Loader2, Calendar, Printer, Download } from 'lucide-svelte';

	function handlePrint() {
		window.print();
	}

	let periods: any[] = $state([]);
	let selectedPeriodId = $state('');
	let reportData: any[] = $state([]);
	let loading = $state(false);
	let error = $state('');

	const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });

	onMount(async () => {
		try {
			const res = await periodsService.list();
			periods = (res.data as any) || [];
			if (periods.length > 0) {
				selectedPeriodId = periods[0].id;
				await loadReport();
			}
		} catch (err) {
			console.error(err);
		}
	});

	async function loadReport() {
		if (!selectedPeriodId) return;
		loading = true;
		error = '';
		try {
			const res = await reportsService.trialBalance(selectedPeriodId);
			// Backend returns { data: { items: [], ... } }
			// Client wrapper returns res (ApiResponse). res.data is the payload.
			// So res.data is { items: [], ... }
			const payload = res.data as any;
			reportData = Array.isArray(payload?.items) ? payload.items : [];
		} catch (err: any) {
			console.error(err);
			error = err.message || 'Failed to load report';
            reportData = [];
		} finally {
			loading = false;
		}
	}

    let totalDebit = $derived((reportData || []).reduce((sum, item) => sum + (parseFloat(item.debit) || 0), 0));
    let totalCredit = $derived((reportData || []).reduce((sum, item) => sum + (parseFloat(item.credit) || 0), 0));
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight">Trial Balance</h2>
			<p class="text-muted-foreground">View account balances for a specific period</p>
		</div>
		<div class="flex items-center gap-2">
            <select
                bind:value={selectedPeriodId}
                class="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 w-[200px]"
            >
                {#each periods as period}
                    <option value={period.id}>{period.name}</option>
                {/each}
            </select>
			<Button on:click={loadReport} disabled={loading}>
                {#if loading}
                    <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                {/if}
                Run Report
            </Button>
			<Button variant="outline" onclick={handlePrint} disabled={reportData.length === 0} class="print:hidden">
				<Printer class="mr-2 h-4 w-4" />
				Print / PDF
			</Button>
		</div>
	</div>

	<Card>
		<CardContent class="pt-6">
			{#if loading && reportData.length === 0}
				<div class="flex justify-center py-12">
					<Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
				</div>
			{:else if error}
                <div class="bg-destructive/15 text-destructive rounded-md p-4 text-center">
					{error}
				</div>
            {:else if reportData.length === 0}
                 <div class="text-muted-foreground py-12 text-center">
					No data available for this period.
				</div>
			{:else}
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Account Code</TableHead>
							<TableHead>Account Name</TableHead>
							<TableHead class="text-right">Debit</TableHead>
							<TableHead class="text-right">Credit</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{#each reportData as item}
							<TableRow>
								<TableCell class="font-mono">{item.account_code}</TableCell>
								<TableCell>{item.account_name}</TableCell>
								<TableCell class="text-right font-mono">
									{parseFloat(item.debit) > 0 ? currencyFormatter.format(item.debit) : '-'}
								</TableCell>
								<TableCell class="text-right font-mono">
									{parseFloat(item.credit) > 0 ? currencyFormatter.format(item.credit) : '-'}
								</TableCell>
							</TableRow>
						{/each}
                        <TableRow class="font-bold bg-muted/50">
                            <TableCell colspan="2">Total</TableCell>
                            <TableCell class="text-right font-mono">{currencyFormatter.format(totalDebit)}</TableCell>
                            <TableCell class="text-right font-mono">{currencyFormatter.format(totalCredit)}</TableCell>
                        </TableRow>
					</TableBody>
				</Table>
			{/if}
		</CardContent>
	</Card>
</div>

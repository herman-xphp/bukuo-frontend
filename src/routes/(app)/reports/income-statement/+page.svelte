<script lang="ts">
	import { reportsService } from '$lib/services/reports';
	import { onMount } from 'svelte';
	import type { IncomeStatement } from '$lib/types';
	import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
	import {
		Card,
		CardContent
	} from '$lib/components/ui/card';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from '$lib/components/ui/table';
	import { Loader2, Printer } from 'lucide-svelte';

	function handlePrint() {
		window.print();
	}

    let startDate = $state(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]);
    let endDate = $state(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0]);
	
	let reportData: IncomeStatement | null = $state(null);
	let loading = $state(false);
	let error = $state('');

	const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });

	async function loadReport() {
		loading = true;
		error = '';
		try {
			const res = await reportsService.incomeStatement(startDate, endDate);
			reportData = res.data;
		} catch (err: any) {
			console.error(err);
			error = err.message || 'Failed to load report';
            reportData = null;
		} finally {
			loading = false;
		}
	}

    onMount(loadReport);
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight">Income Statement</h2>
			<p class="text-muted-foreground">Profit and Loss statement</p>
		</div>
		<div class="flex items-center gap-2">
            <Input type="date" bind:value={startDate} class="w-[150px]" />
            <span class="text-muted-foreground">-</span>
            <Input type="date" bind:value={endDate} class="w-[150px]" />
			<Button on:click={loadReport} disabled={loading}>
                {#if loading}
                    <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                {/if}
                Run Report
            </Button>
            <Button variant="outline" onclick={handlePrint} disabled={!reportData} class="print:hidden">
				<Printer class="mr-2 h-4 w-4" />
				Print / PDF
			</Button>
		</div>
	</div>

	<Card>
		<CardContent class="pt-6">
			{#if loading && !reportData}
				<div class="flex justify-center py-12">
					<Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
				</div>
			{:else if error}
                <div class="bg-destructive/15 text-destructive rounded-md p-4 text-center">
					{error}
				</div>
            {:else if !reportData || (!reportData.revenue && !reportData.expenses)}
                 <div class="text-muted-foreground py-12 text-center">
					No data available for this period.
				</div>
			{:else}
                <div class="space-y-8">
                    <!-- Revenue Section -->
                    <div>
                        <h3 class="font-bold text-lg mb-4">Revenue</h3>
                        <Table>
                            <TableBody>
                                {#each reportData.revenue || [] as item}
                                    <TableRow>
                                        <TableCell>{item.account_name}</TableCell>
                                        <TableCell class="text-right font-mono">{currencyFormatter.format(item.amount)}</TableCell>
                                    </TableRow>
                                {/each}
                                <TableRow class="font-bold bg-muted/20">
                                    <TableCell>Total Revenue</TableCell>
                                    <TableCell class="text-right font-mono">{currencyFormatter.format(reportData.total_revenue || 0)}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>

                     <!-- Expense Section -->
                     <div>
                        <h3 class="font-bold text-lg mb-4">Expenses</h3>
                        <Table>
                            <TableBody>
                                {#each reportData.expenses || [] as item}
                                    <TableRow>
                                        <TableCell>{item.account_name}</TableCell>
                                        <TableCell class="text-right font-mono">{currencyFormatter.format(item.amount)}</TableCell>
                                    </TableRow>
                                {/each}
                                <TableRow class="font-bold bg-muted/20">
                                    <TableCell>Total Expenses</TableCell>
                                    <TableCell class="text-right font-mono">{currencyFormatter.format(reportData.total_expenses || 0)}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>

                     <!-- Net Income -->
                     <div class="flex justify-between items-center bg-muted/50 p-4 rounded-md font-bold text-lg">
                        <span>Net Income</span>
                        <span class={reportData.net_income >= 0 ? 'text-green-600' : 'text-red-600'}>
                            {currencyFormatter.format(reportData.net_income || 0)}
                        </span>
                     </div>
                </div>
			{/if}
		</CardContent>
	</Card>
</div>

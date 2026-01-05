<script lang="ts">
	import { reportsService } from '$lib/services/reports';
	import { onMount } from 'svelte';
	import type { BalanceSheet } from '$lib/types';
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
		TableRow
	} from '$lib/components/ui/table';
	import { Loader2, Printer } from 'lucide-svelte';

	function handlePrint() {
		window.print();
	}

    let asOfDate = $state(new Date().toISOString().split('T')[0]);
	
	let reportData: BalanceSheet | null = $state(null);
	let loading = $state(false);
	let error = $state('');

	const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });

	async function loadReport() {
		loading = true;
		error = '';
		try {
			const res = await reportsService.balanceSheet(asOfDate);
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
			<h2 class="text-3xl font-bold tracking-tight">Balance Sheet</h2>
			<p class="text-muted-foreground">Financial position as of a specific date</p>
		</div>
		<div class="flex items-center gap-2">
            <span class="text-sm font-medium">As of:</span>
            <Input type="date" bind:value={asOfDate} class="w-[150px]" />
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
            {:else if !reportData}
                 <div class="text-muted-foreground py-12 text-center">
					No data available.
				</div>
			{:else}
                <div class="grid md:grid-cols-2 gap-8">
                    <!-- Assets -->
                    <div class="space-y-4">
                        <h3 class="font-bold text-lg border-b pb-2">Assets</h3>
                        <Table>
                            <TableBody>
                                {#each reportData.assets || [] as item}
                                    <TableRow>
                                        <TableCell>{item.account_name}</TableCell>
                                        <TableCell class="text-right font-mono">{currencyFormatter.format(item.balance)}</TableCell>
                                    </TableRow>
                                {/each}
                                <TableRow class="font-bold bg-muted/20">
                                    <TableCell>Total Assets</TableCell>
                                    <TableCell class="text-right font-mono">{currencyFormatter.format(reportData.total_assets || 0)}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>

                     <!-- Liabilities & Equity -->
                     <div class="space-y-8">
                        <!-- Liabilities -->
                        <div class="space-y-4">
                            <h3 class="font-bold text-lg border-b pb-2">Liabilities</h3>
                            <Table>
                                <TableBody>
                                    {#each reportData.liabilities || [] as item}
                                        <TableRow>
                                            <TableCell>{item.account_name}</TableCell>
                                            <TableCell class="text-right font-mono">{currencyFormatter.format(item.balance)}</TableCell>
                                        </TableRow>
                                    {/each}
                                    <TableRow class="font-bold bg-muted/20">
                                        <TableCell>Total Liabilities</TableCell>
                                        <TableCell class="text-right font-mono">{currencyFormatter.format(reportData.total_liabilities || 0)}</TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>

                         <!-- Equity -->
                        <div class="space-y-4">
                            <h3 class="font-bold text-lg border-b pb-2">Equity</h3>
                            <Table>
                                <TableBody>
                                    {#each reportData.equity || [] as item}
                                        <TableRow>
                                            <TableCell>{item.account_name}</TableCell>
                                            <TableCell class="text-right font-mono">{currencyFormatter.format(item.balance)}</TableCell>
                                        </TableRow>
                                    {/each}
                                    <TableRow class="font-bold bg-muted/20">
                                        <TableCell>Total Equity</TableCell>
                                        <TableCell class="text-right font-mono">{currencyFormatter.format(reportData.total_equity || 0)}</TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>
                        
                         <div class="flex justify-between items-center bg-muted/50 p-4 rounded-md font-bold text-sm">
                            <span>Total Liabilities & Equity</span>
                            <span>
                                {currencyFormatter.format((reportData.total_liabilities || 0) + (reportData.total_equity || 0))}
                            </span>
                         </div>
                    </div>
                </div>
			{/if}
		</CardContent>
	</Card>
</div>

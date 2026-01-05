<script lang="ts">
	import { goto } from '$app/navigation';
	import { payrollService, type PayRun } from '$lib/services/payroll';
	import { onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
	import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
	import { Badge } from '$lib/components/ui/badge';
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
	import { Loader2, Plus, Calendar, DollarSign, Eye, MoreHorizontal, FileText } from 'lucide-svelte';

	let runs: PayRun[] = $state([]);
	let loading = $state(true);
	let error = $state('');
	let page = $state(1);
	let pageSize = $state(20);
	let total = $state(0);

	const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
	const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

	onMount(async () => {
		await loadRuns();
	});

	async function loadRuns() {
		loading = true;
		try {
			const res = await payrollService.listPayRuns(page, pageSize);
			runs = Array.isArray(res.data) ? res.data : (res as any).data?.data || [];
			total = (res as any).meta?.total || (res as any).data?.total || 0;
		} catch (err: any) {
			console.error('Failed to load runs:', err);
			error = err.message || 'Failed to load pay runs';
		} finally {
			loading = false;
		}
	}

	function getStatusColor(status: string) {
		switch (status) {
			case 'APPROVED': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
			case 'PAID': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
			case 'VOID': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
			default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800/30 dark:text-gray-300';
		}
	}
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight flex items-center gap-2">
				<FileText class="h-8 w-8" />
				Payroll Runs
			</h2>
			<p class="text-muted-foreground">Manage payroll periods and salary payments</p>
		</div>
		<Button href="/payroll/runs/create">
			<Plus class="mr-2 h-4 w-4" />
			New Pay Run
		</Button>
	</div>

	<Card>
		<CardHeader>
			<CardTitle>History</CardTitle>
			<CardDescription>
				List of processed payroll runs
			</CardDescription>
		</CardHeader>
		<CardContent>
			{#if loading && runs.length === 0}
				<div class="flex justify-center py-12">
					<Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
				</div>
			{:else if error}
				<div class="bg-destructive/15 text-destructive rounded-md p-4 text-center">
					{error}
				</div>
			{:else if runs.length === 0}
				<div class="text-muted-foreground py-12 text-center flex flex-col items-center gap-2">
					<Calendar class="h-12 w-12 opacity-50" />
					<p>No pay runs found. Create your first payroll run to get started.</p>
				</div>
			{:else}
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Payment Date</TableHead>
							<TableHead>Period</TableHead>
							<TableHead>Status</TableHead>
							<TableHead class="text-right">Total Gross</TableHead>
							<TableHead class="text-right">Total Net</TableHead>
							<TableHead class="text-right">Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{#each runs as run}
							<TableRow>
								<TableCell class="font-medium">
									{dateFormatter.format(new Date(run.payment_date))}
								</TableCell>
								<TableCell>
									<div class="text-sm">
										{dateFormatter.format(new Date(run.start_date))} - {dateFormatter.format(new Date(run.end_date))}
									</div>
								</TableCell>
								<TableCell>
									<Badge variant="outline" class={getStatusColor(run.status)}>
										{run.status}
									</Badge>
								</TableCell>
								<TableCell class="text-right font-mono">
									{currencyFormatter.format(run.total_gross)}
								</TableCell>
								<TableCell class="text-right font-mono font-bold">
									{currencyFormatter.format(run.total_net)}
								</TableCell>
								<TableCell class="text-right">
									<DropdownMenu.Root>
										<DropdownMenu.Trigger class="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background hover:bg-accent hover:text-accent-foreground h-8 w-8 p-0">
											<span class="sr-only">Open menu</span>
											<MoreHorizontal class="h-4 w-4" />
										</DropdownMenu.Trigger>
										<DropdownMenu.Content align="end">
											<DropdownMenu.Group>
												<DropdownMenu.Label>Actions</DropdownMenu.Label>
												<DropdownMenu.Item onclick={() => goto(`/payroll/runs/${run.id}`)}>
													<Eye class="mr-2 h-4 w-4" />
													View Details
												</DropdownMenu.Item>
											</DropdownMenu.Group>
										</DropdownMenu.Content>
									</DropdownMenu.Root>
								</TableCell>
							</TableRow>
						{/each}
					</TableBody>
				</Table>
			{/if}
		</CardContent>
	</Card>
</div>

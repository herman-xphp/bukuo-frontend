<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { payrollService, type PayRun } from '$lib/services/payroll';
	import { onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
	import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
	import { Badge } from '$lib/components/ui/badge';
	import { Loader2, ArrowLeft, CheckCircle, FileText, Printer } from 'lucide-svelte';

	let id = $derived($page.params.id);
	let run: PayRun | null = $state(null);
	let loading = $state(true);
	let approving = $state(false);
	let error = $state('');

	const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
	const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' });

	onMount(async () => {
		await loadRun();
	});

	async function loadRun() {
		if (!id) return;
		loading = true;
		try {
			const res = await payrollService.getPayRun(id);
			run = res.data;
		} catch (err: any) {
			console.error('Failed to load run:', err);
			error = err.message;
		} finally {
			loading = false;
		}
	}

	async function handleApprove() {
		if (!confirm('Are you sure you want to approve this pay run? This will create a Journal Entry and lock the payroll.')) return;
		
		approving = true;
		try {
			await payrollService.approvePayRun(id);
			await loadRun(); // Reload to get new status
		} catch (err: any) {
			alert('Failed to approve: ' + err.message);
		} finally {
			approving = false;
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
	<div class="flex items-center gap-4">
		<Button variant="ghost" size="icon" href="/payroll/runs">
			<ArrowLeft class="h-4 w-4" />
		</Button>
		<div>
			<h2 class="text-2xl font-bold tracking-tight">Pay Run Details</h2>
			{#if run}
				<p class="text-muted-foreground">
					Period: {dateFormatter.format(new Date(run.start_date))} - {dateFormatter.format(new Date(run.end_date))}
				</p>
			{/if}
		</div>
		<div class="ml-auto flex gap-2">
			{#if run?.status === 'DRAFT'}
				<Button onclick={handleApprove} disabled={approving}>
					{#if approving}
						<Loader2 class="mr-2 h-4 w-4 animate-spin" />
					{:else}
						<CheckCircle class="mr-2 h-4 w-4" />
					{/if}
					Approve & Post Journal
				</Button>
			{:else if run?.status === 'APPROVED'}
				<Button variant="outline" href="#">
					<Printer class="mr-2 h-4 w-4" />
					Print Slips
				</Button>
			{/if}
		</div>
	</div>

	{#if loading}
		<div class="flex justify-center py-12">
			<Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
		</div>
	{:else if error}
		<div class="bg-destructive/15 text-destructive rounded-md p-4 text-center">
			{error}
		</div>
	{:else if run}
		<!-- Header Stats -->
		<div class="grid grid-cols-1 md:grid-cols-4 gap-4">
			<Card>
				<CardContent class="pt-6">
					<p class="text-sm text-muted-foreground">Status</p>
					<Badge variant="outline" class="mt-1 {getStatusColor(run.status)}">
						{run.status}
					</Badge>
				</CardContent>
			</Card>
			<Card>
				<CardContent class="pt-6">
					<p class="text-sm text-muted-foreground">Payment Date</p>
					<p class="text-lg font-bold">{dateFormatter.format(new Date(run.payment_date))}</p>
				</CardContent>
			</Card>
			<Card>
				<CardContent class="pt-6">
					<p class="text-sm text-muted-foreground">Total Gross Pay</p>
					<p class="text-lg font-bold">{currencyFormatter.format(run.total_gross)}</p>
				</CardContent>
			</Card>
			<Card>
				<CardContent class="pt-6">
					<p class="text-sm text-muted-foreground">Total Net Pay</p>
					<p class="text-lg font-bold text-green-600">{currencyFormatter.format(run.total_net)}</p>
				</CardContent>
			</Card>
		</div>

		<!-- Slips List -->
		<Card>
			<CardHeader>
				<CardTitle>Payslips</CardTitle>
				<CardDescription>Individual employee salary details</CardDescription>
			</CardHeader>
			<CardContent>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Employee</TableHead>
							<TableHead class="text-right">Basic Salary</TableHead>
							<TableHead class="text-right">Gross Pay</TableHead>
							<TableHead class="text-right">Deductions</TableHead>
							<TableHead class="text-right">Net Pay</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{#each run.slips || [] as slip}
							<TableRow>
								<TableCell class="font-medium">{slip.employee_name}</TableCell>
								<TableCell class="text-right text-muted-foreground">
									{currencyFormatter.format(slip.basic_salary)}
								</TableCell>
								<TableCell class="text-right">
									{currencyFormatter.format(slip.gross_pay)}
								</TableCell>
								<TableCell class="text-right text-red-600">
									{slip.deductions > 0 ? '-' : ''}{currencyFormatter.format(slip.deductions)}
								</TableCell>
								<TableCell class="text-right font-bold">
									{currencyFormatter.format(slip.net_pay)}
								</TableCell>
							</TableRow>
						{/each}
						{#if (run.slips || []).length === 0}
							<TableRow>
								<TableCell colspan="5" class="text-center py-8 text-muted-foreground">
									No payslips found in this run.
								</TableCell>
							</TableRow>
						{/if}
					</TableBody>
				</Table>
			</CardContent>
		</Card>
	{/if}
</div>

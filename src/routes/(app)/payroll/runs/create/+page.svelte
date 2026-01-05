<script lang="ts">
	import { goto } from '$app/navigation';
	import { payrollService } from '$lib/services/payroll';
	import { periodsService } from '$lib/services/periods';
	import { onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '$lib/components/ui/card';
	import { Label } from '$lib/components/ui/label';
	import { Input } from '$lib/components/ui/input';
	import { Loader2, ArrowLeft, Calendar, AlertTriangle } from 'lucide-svelte';
	import ConfirmationModal from '$lib/components/ui/ConfirmationModal.svelte';
	import { toast } from 'svelte-sonner';
	import type { Period } from '$lib/types';

	let loading = $state(false);
	let periods: Period[] = $state([]);
	let selectedPeriodId = $state('');
	let paymentDate = $state(new Date().toISOString().split('T')[0]);
	
	let confirmOpen = $state(false);

	onMount(async () => {
		try {
			const res = await periodsService.list(); 
			const data = (res as any).data?.data || (Array.isArray(res.data) ? res.data : []);
			// Sort by latest start date
			periods = data.sort((a: Period, b: Period) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime());
		} catch (err) {
			console.error('Failed to load periods', err);
			toast.error('Failed to load accounting periods');
		}
	});

	let selectedPeriod = $derived(periods.find(p => p.id === selectedPeriodId));

	function handleGenerateClick() {
		if (!selectedPeriodId || !paymentDate) {
			toast.error('Please fill in all required fields');
			return;
		}
		confirmOpen = true;
	}

	async function handleConfirmGenerate() {
		confirmOpen = false;
		loading = true;
		try {
			const p = selectedPeriod!;
			const startDate = new Date(p.start_date).toISOString().split('T')[0];
			const endDate = new Date(p.end_date).toISOString().split('T')[0];

			await payrollService.createPayRun({
				period_id: selectedPeriodId,
				start_date: startDate,
				end_date: endDate,
				payment_date: paymentDate
			});
			
			toast.success('Payroll run generated successfully');
			goto('/payroll/runs');
		} catch (err: any) {
			console.error('Failed to create run:', err);
			toast.error(err.message || 'Failed to generate pay run');
		} finally {
			loading = false;
		}
	}
</script>

<div class="max-w-2xl mx-auto space-y-6">
	<Button variant="ghost" href="/payroll/runs" class="pl-0">
		<ArrowLeft class="mr-2 h-4 w-4" />
		Back to Runs
	</Button>

	<Card>
		<CardHeader>
			<CardTitle>New Payroll Run</CardTitle>
			<CardDescription>
				Select a period to generate payroll for. This will calculate salaries for all active employees.
			</CardDescription>
		</CardHeader>
		<CardContent class="space-y-6">
			<div class="space-y-2">
				<Label>Accounting Period</Label>
				<select
					class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
					bind:value={selectedPeriodId}
				>
					<option value="" disabled selected>Select a period</option>
					{#each periods as p}
						<option value={p.id}>
							{p.name} ({new Date(p.start_date).toLocaleDateString()} - {new Date(p.end_date).toLocaleDateString()}) [{p.status}]
						</option>
					{/each}
				</select>
				{#if periods.length === 0}
					<p class="text-xs text-muted-foreground text-yellow-600 flex items-center mt-2">
						<AlertTriangle class="h-3 w-3 mr-1" />
						No periods found. Please create an accounting period first.
					</p>
				{/if}
			</div>

			{#if selectedPeriod}
				<div class="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg border border-border/50">
					<div>
						<Label class="text-xs text-muted-foreground">Period Start</Label>
						<div class="font-medium flex items-center">
							<Calendar class="h-3 w-3 mr-2 opacity-70"/> 
							{new Date(selectedPeriod.start_date).toLocaleDateString()}
						</div>
					</div>
					<div>
						<Label class="text-xs text-muted-foreground">Period End</Label>
						<div class="font-medium flex items-center">
							<Calendar class="h-3 w-3 mr-2 opacity-70"/>
							{new Date(selectedPeriod.end_date).toLocaleDateString()}
						</div>
					</div>
				</div>
			{/if}

			<div class="space-y-2">
				<Label>Payment Date</Label>
				<Input type="date" bind:value={paymentDate} />
				<p class="text-xs text-muted-foreground">
					The date when payment is made. This date will be used for the Journal Entry.
				</p>
			</div>

		</CardContent>
		<CardFooter class="flex justify-end gap-2">
			<Button variant="outline" href="/payroll/runs">Cancel</Button>
			<Button onclick={handleGenerateClick} disabled={loading || !selectedPeriodId}>
				{#if loading}
					<Loader2 class="mr-2 h-4 w-4 animate-spin" />
				{/if}
				Generate Payroll
			</Button>
		</CardFooter>
	</Card>
</div>

<ConfirmationModal
	bind:open={confirmOpen}
	title="Generate Payroll Run?"
	description={`Are you sure you want to generate payroll for ${selectedPeriod?.name}? This will calculate salaries for all active employees for the period ${new Date(selectedPeriod?.start_date || '').toLocaleDateString()} to ${new Date(selectedPeriod?.end_date || '').toLocaleDateString()}.`}
	confirmText="Yes, Generate"
	onConfirm={handleConfirmGenerate}
	loading={loading}
/>

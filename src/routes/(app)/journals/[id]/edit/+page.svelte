<script lang="ts">
	import { journalsService } from '$lib/services/journals';
	import { accountsService } from '$lib/services/accounts';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '$lib/components/ui/card';
	import { Trash2, Plus, Loader2 } from 'lucide-svelte';
	import { cn } from '$lib/utils';

	const journalId = $page.params.id;

	let entryDate = $state('');
	let description = $state('');

	let lines = $state([
		{ account_id: '', description: '', debit_amount: '0', credit_amount: '0' },
		{ account_id: '', description: '', debit_amount: '0', credit_amount: '0' }
	]);

	let accounts = $state<any[]>([]);
	let loading = $state(false);
	let pageLoading = $state(true);
	let error = $state('');

	onMount(async () => {
		try {
			// Load Accounts and Journal Data in parallel
			const [accRes, journalRes] = await Promise.all([
				accountsService.list(),
				journalsService.get(journalId)
			]);

			accounts = (accRes.data as any) || [];
			
			const journal = journalRes.data;
			if (journal) {
				entryDate = journal.entry_date.split('T')[0];
				description = journal.description;
				lines = journal.lines.map((l: any) => ({
					account_id: l.account_id,
					description: l.description,
					debit_amount: l.debit_amount.toString(),
					credit_amount: l.credit_amount.toString()
				}));
			}
		} catch (e: any) {
			console.error(e);
			error = e.message || 'Failed to load data';
		} finally {
			pageLoading = false;
		}
	});

	function addLine() {
		lines = [...lines, { account_id: '', description: '', debit_amount: '0', credit_amount: '0' }];
	}

	function removeLine(index: number) {
		if (lines.length > 2) {
			lines = lines.filter((_, i) => i !== index);
		}
	}

	let totalDebit = $derived((lines || []).reduce((sum, l) => sum + (parseFloat(l.debit_amount) || 0), 0));
	let totalCredit = $derived((lines || []).reduce((sum, l) => sum + (parseFloat(l.credit_amount) || 0), 0));
	let balanced = $derived(Math.abs(totalDebit - totalCredit) < 0.01 && totalDebit > 0);

	async function handleSubmit() {
		if (!balanced) {
			error = 'Total Debit must equal Total Credit';
			return;
		}

		if (!description) {
			error = 'Description is required';
			return;
		}

		if (lines.some((l) => !l.account_id)) {
			error = 'All lines must have an account selected';
			return;
		}

		loading = true;
		error = '';

		try {
			await journalsService.update(journalId, {
				entry_date: entryDate,
				description,
				lines: lines.map((l) => ({
					...l,
					debit_amount: l.debit_amount.toString(),
					credit_amount: l.credit_amount.toString()
				}))
			});
			goto(`/journals/${journalId}`);
		} catch (err: any) {
			error = err.message || 'Failed to update journal';
		} finally {
			loading = false;
		}
	}
</script>

<div class="mx-auto max-w-4xl space-y-6">
	<div class="flex items-center justify-between">
		<h2 class="text-3xl font-bold tracking-tight">Edit Journal Entry</h2>
	</div>

	{#if pageLoading}
		<div class="flex justify-center p-8">
			<Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
		</div>
	{:else}
		<Card>
			<CardHeader>
				<CardTitle>Entry Details</CardTitle>
			</CardHeader>
			<CardContent class="grid gap-6">
				{#if error}
					<div class="bg-destructive/15 text-destructive rounded-md p-3 text-sm">
						{error}
					</div>
				{/if}

				<div class="grid grid-cols-1 gap-4 md:grid-cols-3">
					<div class="space-y-2">
						<Label htmlFor="date">Date</Label>
						<Input type="date" id="date" bind:value={entryDate} />
					</div>
					<div class="space-y-2 md:col-span-2">
						<Label htmlFor="desc">Description</Label>
						<Input id="desc" bind:value={description} placeholder="e.g. Opening Balance Adjustment" />
					</div>
				</div>

				<div class="rounded-md border">
					<div
						class="bg-muted/50 text-muted-foreground grid grid-cols-12 gap-4 border-b p-4 text-sm font-medium"
					>
						<div class="col-span-4">Account</div>
						<div class="col-span-3">Description</div>
						<div class="col-span-2 text-right">Debit</div>
						<div class="col-span-2 text-right">Credit</div>
						<div class="col-span-1"></div>
					</div>

					{#each lines as line, i}
						<div class="grid grid-cols-12 items-start gap-4 border-b p-4 last:border-0">
							<div class="col-span-4">
								<select
									bind:value={line.account_id}
									class="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus:ring-ring flex h-10 w-full items-center justify-between rounded-md border px-3 py-2 text-sm focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
								>
									<option value="">Select Account</option>
									{#each accounts as acc}
										<option value={acc.id}>{acc.code} - {acc.name}</option>
									{/each}
								</select>
							</div>
							<div class="col-span-3">
								<Input bind:value={line.description} placeholder="Line description" />
							</div>
							<div class="col-span-2">
								<Input type="number" bind:value={line.debit_amount} class="text-right" step="0.01" />
							</div>
							<div class="col-span-2">
								<Input type="number" bind:value={line.credit_amount} class="text-right" step="0.01" />
							</div>
							<div class="col-span-1 flex justify-end">
								<Button
									variant="ghost"
									size="icon"
									on:click={() => removeLine(i)}
									disabled={lines.length <= 2}
									class="text-muted-foreground hover:text-destructive shrink-0"
								>
									<Trash2 size={16} />
								</Button>
							</div>
						</div>
					{/each}

					<div class="bg-muted/20 p-4">
						<Button
							variant="ghost"
							size="sm"
							class="text-primary hover:text-primary gap-2"
							on:click={addLine}
						>
							<Plus size={16} /> Add Line
						</Button>
					</div>
				</div>
			</CardContent>
			<CardFooter class="bg-muted/50 flex flex-col gap-4 border-t p-6">
				<div class="flex w-full justify-end gap-8 text-sm font-medium">
					<div class="flex gap-4">
						<span class="text-muted-foreground">Total Debit:</span>
						<span>{totalDebit.toFixed(2)}</span>
					</div>
					<div class="flex gap-4">
						<span class="text-muted-foreground">Total Credit:</span>
						<span>{totalCredit.toFixed(2)}</span>
					</div>
					<div class={cn('font-bold', balanced ? 'text-green-600' : 'text-destructive')}>
						{balanced ? 'Balanced' : 'Unbalanced'}
					</div>
				</div>

				<div class="flex w-full justify-end gap-4 pt-4">
					<Button variant="outline" href={`/journals/${journalId}`}>Cancel</Button>
					<Button on:click={handleSubmit} disabled={!balanced || loading}>
						{#if loading}
							<Loader2 class="mr-2 h-4 w-4 animate-spin" />
							Saving...
						{:else}
							Save Changes
						{/if}
					</Button>
				</div>
			</CardFooter>
		</Card>
	{/if}
</div>

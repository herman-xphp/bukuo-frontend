<script lang="ts">
	import { page } from '$app/stores';
	import { journalsService } from '$lib/services/journals';
	import { onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import {
		Card,
		CardContent,
		CardHeader,
		CardTitle,
		CardDescription,
		CardFooter
	} from '$lib/components/ui/card';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from '$lib/components/ui/table';
	import { Loader2, ArrowLeft, CheckCircle, Send, FileCheck, RotateCcw, Pencil } from 'lucide-svelte';
	import { goto } from '$app/navigation';

	const journalId = $page.params.id;
	let journal: any = $state(null);
	let loading = $state(true);
	let actionLoading = $state(false);
	let error = $state('');

	const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });

	// Calculate totals from journal lines
	function calculateTotal(lines: any[] = []) {
		return {
			debit: lines.reduce((sum, line) => sum + (parseFloat(line.debit_amount) || 0), 0),
			credit: lines.reduce((sum, line) => sum + (parseFloat(line.credit_amount) || 0), 0)
		};
	}

	async function loadJournal() {
		loading = true;
		try {
			const res = await journalsService.get(journalId);
			journal = res.data;
		} catch (err: any) {
			error = err.message || 'Failed to load journal';
		} finally {
			loading = false;
		}
	}

	onMount(loadJournal);

	async function handleAction(action: () => Promise<any>, successMessage: string) {
		if (!confirm('Are you sure you want to proceed?')) return;
		actionLoading = true;
		try {
			await action();
			await loadJournal();
			// Optionally show a toast here
		} catch (err: any) {
			alert(err.message || 'Action failed');
		} finally {
			actionLoading = false;
		}
	}
</script>

<div class="space-y-6">
	<div class="flex items-center gap-4">
		<Button variant="ghost" size="icon" href="/journals">
			<ArrowLeft size={20} />
		</Button>
		<div>
			<h2 class="text-3xl font-bold tracking-tight">Journal Details</h2>
			<p class="text-muted-foreground">View and manage journal entry</p>
		</div>
	</div>

	{#if loading}
		<div class="flex justify-center py-12">
			<Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
		</div>
	{:else if error}
		<div class="rounded-md bg-destructive/15 p-4 text-destructive">
			{error}
		</div>
	{:else if journal}
		<div class="grid gap-6 md:grid-cols-3">
			<div class="md:col-span-2 space-y-6">
				<Card>
					<CardHeader>
						<div class="flex justify-between items-start">
							<div>
								<CardTitle>{journal.description}</CardTitle>
								<CardDescription>
									{new Date(journal.entry_date).toLocaleDateString()}
								</CardDescription>
							</div>
							<div class="flex flex-col items-end gap-2">
								<span
									class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
                                    {journal.status === 'DRAFT'
										? 'bg-gray-100 text-gray-800'
										: journal.status === 'PENDING_APPROVAL'
											? 'bg-yellow-100 text-yellow-800'
											: journal.status === 'APPROVED'
												? 'bg-blue-100 text-blue-800'
												: journal.status === 'POSTED'
													? 'bg-green-100 text-green-800'
													: 'bg-red-100 text-red-800'}"
								>
									{journal.status}
								</span>
								<span class="text-xs text-muted-foreground font-mono">{journal.entry_number}</span>
							</div>
						</div>
					</CardHeader>
					<CardContent>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Account</TableHead>
									<TableHead>Description</TableHead>
									<TableHead class="text-right">Debit</TableHead>
									<TableHead class="text-right">Credit</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{#each journal.lines as line}
									<TableRow>
										<TableCell>
											<div class="font-medium">{line.account_code}</div>
											<div class="text-xs text-muted-foreground">{line.account_name}</div>
										</TableCell>
										<TableCell>{line.description}</TableCell>
										<TableCell class="text-right font-mono">
											{line.debit_amount > 0
												? currencyFormatter.format(line.debit_amount)
												: '-'}
										</TableCell>
										<TableCell class="text-right font-mono">
											{line.credit_amount > 0
												? currencyFormatter.format(line.credit_amount)
												: '-'}
										</TableCell>
									</TableRow>
								{/each}
								<TableRow class="font-bold">
									<TableCell colspan="2">Total</TableCell>
									<TableCell class="text-right font-mono">
										{currencyFormatter.format(calculateTotal(journal.lines).debit)}
									</TableCell>
									<TableCell class="text-right font-mono">
										{currencyFormatter.format(calculateTotal(journal.lines).credit)}
									</TableCell>
								</TableRow>
							</TableBody>
						</Table>
					</CardContent>
				</Card>
			</div>

			{#if $page.data.user?.role !== 'VIEWER'}
			<div class="space-y-6">
				<Card>
					<CardHeader>
						<CardTitle>Actions</CardTitle>
						<CardDescription>Manage workflow state</CardDescription>
					</CardHeader>
					<CardContent class="grid gap-2">
                        {#if journal.status === 'DRAFT'}
                            <Button variant="secondary" class="w-full gap-2 mb-2" href={`/journals/${journalId}/edit`}>
                                <Pencil size={16} /> Edit Journal
                            </Button>
                            <Button class="w-full gap-2" on:click={() => handleAction(() => journalsService.submit(journalId), 'Submitted for approval')} disabled={actionLoading}>
                                <Send size={16} /> Submit for Approval
                            </Button>
                            <Button variant="outline" class="w-full gap-2" on:click={() => handleAction(() => journalsService.post(journalId), 'Journal posted')} disabled={actionLoading}>
                                <FileCheck size={16} /> Direct Post
                            </Button>
                        {/if}

                        {#if journal.status === 'PENDING_APPROVAL'}
                             <Button class="w-full gap-2" on:click={() => handleAction(() => journalsService.approve(journalId), 'Journal approved')} disabled={actionLoading}>
                                <CheckCircle size={16} /> Approve
                            </Button>
                             <Button variant="destructive" class="w-full gap-2" on:click={() => handleAction(() => journalsService.reject(journalId, 'Rejected'), 'Journal rejected')} disabled={actionLoading}>
                                <RotateCcw size={16} /> Reject
                            </Button>
                        {/if}

                        {#if journal.status === 'APPROVED'}
                            <Button class="w-full gap-2" on:click={() => handleAction(() => journalsService.post(journalId), 'Journal posted')} disabled={actionLoading}>
                                <FileCheck size={16} /> Post Journal
                            </Button>
                        {/if}

                        {#if journal.status === 'POSTED'}
                             <Button variant="destructive" class="w-full gap-2" on:click={() => handleAction(() => journalsService.reverse(journalId, new Date().toISOString().split('T')[0]), 'Journal reversed')} disabled={actionLoading}>
                                <RotateCcw size={16} /> Reverse Journal
                            </Button>
                        {/if}
					</CardContent>
				</Card>
			</div>
			{/if}
		</div>
	{/if}
</div>

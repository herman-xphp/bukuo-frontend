<script lang="ts">
	import { journalsService } from '$lib/services/journals';
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { Button } from '$lib/components/ui/button';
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
	import { Plus, Loader2 } from 'lucide-svelte';
    import DataTable from '$lib/components/ui/data-table/DataTable.svelte';
    import type { PaginatedResponse, Journal, JournalLine } from '$lib/types';

	let journals = $state<Journal[]>([]);
	let loading = $state(true);
	let error = $state('');

    let pageIndex = $state(1);
    let pageSize = $state(10);
    let total = $state(0);
    let search = $state('');

	onMount(fetchJournals);

    async function fetchJournals() {
        loading = true;
        try {
            const res = await journalsService.list({ page: pageIndex, limit: pageSize, q: search });
             if (res.data && 'items' in res.data) {
                const paginated = res.data as PaginatedResponse<Journal>;
			    journals = paginated.items || [];
                total = paginated.total;
            } else {
                journals = (res.data as Journal[]) || [];
                total = journals.length;
            }
        } catch (err: any) {
             console.error('Failed to fetch journals', err);
			error = err.message || 'Failed to load journals';
        } finally {
            loading = false;
        }
    }

    function handleTableChange(details: { page: number, limit: number, search: string }) {
        pageIndex = details.page;
        pageSize = details.limit;
        search = details.search;
        fetchJournals();
    }

	const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });

	function getStatusBadgeClass(status: string) {
		switch (status) {
			case 'DRAFT':
				return 'bg-gray-100 text-gray-800';
			case 'PENDING_APPROVAL':
				return 'bg-yellow-100 text-yellow-800';
			case 'POSTED':
				return 'bg-green-100 text-green-800';
			case 'REVERSED':
				return 'bg-red-100 text-red-800';
			case 'REJECTED':
				return 'bg-red-100 text-red-800';
			default:
				return 'bg-gray-100 text-gray-800';
		}
	}

	function formatStatus(status: string) {
		return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
	}

	function calculateTotal(journal: Journal) {
		if (!journal.lines) return 0;
		return journal.lines.reduce((sum: number, line: JournalLine) => {
			return sum + (parseFloat(String(line.debit_amount)) || 0);
		}, 0);
	}
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight">Journals</h2>
			<p class="text-muted-foreground">Manage journal entries and approvals</p>
		</div>
		{#if $page.data.user?.role !== 'VIEWER'}
			<Button href="/journals/new" class="gap-2">
				<Plus size={16} /> New Journal Entry
			</Button>
		{/if}
	</div>

	<Card>
		<CardHeader>
			<CardTitle>All Journal Entries</CardTitle>
			<CardDescription>View and manage all journal entries.</CardDescription>
		</CardHeader>
		<CardContent>
			{#if error}
				<div class="bg-destructive/15 text-destructive rounded-md p-4 text-center">
					{error}
				</div>
			{:else}
				<DataTable
					data={journals}
					total={total}
					bind:page={pageIndex}
					bind:pageSize={pageSize}
					loading={loading}
					onchange={handleTableChange}
					searchPlaceholder="Search journals..."
				>
					{#snippet header()}
						<TableRow>
							<TableHead>Entry #</TableHead>
							<TableHead>Date</TableHead>
							<TableHead>Description</TableHead>
							<TableHead class="text-right">Amount</TableHead>
							<TableHead>Status</TableHead>
							<TableHead></TableHead>
						</TableRow>
					{/snippet}
					{#snippet row(item: Journal)}
						<TableRow>
							<TableCell class="font-mono text-sm">{item.entry_number}</TableCell>
							<TableCell>{new Date(item.entry_date).toLocaleDateString('id-ID')}</TableCell>
							<TableCell class="max-w-[200px] truncate">{item.description}</TableCell>
							<TableCell class="text-right font-mono"
								>{currencyFormatter.format(calculateTotal(item))}</TableCell
							>
							<TableCell>
								<span
									class="inline-flex items-center rounded-full border border-transparent px-2.5 py-0.5 text-xs font-semibold {getStatusBadgeClass(item.status || '')}"
								>
									{formatStatus(item.status || '')}
								</span>
							</TableCell>
							<TableCell>
								<Button variant="outline" size="sm" href={`/journals/${item.id}`}>View</Button>
							</TableCell>
						</TableRow>
					{/snippet}
				</DataTable>
			{/if}
		</CardContent>
	</Card>
</div>

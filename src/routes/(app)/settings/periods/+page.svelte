<script lang="ts">
	import DataTable from '$lib/components/ui/data-table/DataTable.svelte';
	import { periodsService } from '$lib/services/periods';
	import type { Period, PaginatedResponse } from '$lib/types';
	import { onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
	import {
		Card,
		CardContent,
		CardHeader,
		CardTitle,
		CardDescription
	} from '$lib/components/ui/card';
	import {
		TableCell,
		TableHead,
		TableRow
	} from '$lib/components/ui/table';
	/* Dialog removed */
	import { Loader2, Plus, Pencil, Trash2 } from 'lucide-svelte';
    import { toast } from 'svelte-sonner';
    import ConfirmationModal from '$lib/components/ui/ConfirmationModal.svelte';

	let periods: Period[] = $state([]);
	let loading = $state(true);
	let error = $state('');
    let createLoading = $state(false);
    let open = $state(false);
    let editOpen = $state(false);

    // Delete state
    let showDeleteModal = $state(false);
    let deleteTargetId = $state('');
    let deleting = $state(false);

    let pageIndex = $state(1);
    let pageSize = $state(10);
    let total = $state(0);
    let search = $state('');

    let newPeriod = $state({
        name: '',
        start_date: '',
        end_date: ''
    });

    let editingPeriod = $state({
        id: '',
        name: '',
        start_date: '',
        end_date: ''
    });

	onMount(loadPeriods);

    async function loadPeriods() {
        loading = true;
        try {
            const res = await periodsService.list({ page: pageIndex, limit: pageSize, q: search });
             if (res.data && 'items' in res.data) {
                const paginated = res.data as PaginatedResponse<Period>;
			    periods = paginated.items || [];
                total = paginated.total;
            } else {
                periods = (res.data as Period[]) || [];
                total = periods.length;
            }
        } catch (err) {
            toast.error((err as Error).message);
        } finally {
            loading = false;
        }
    }

    function handleTableChange(e: CustomEvent) {
        pageIndex = e.detail.page;
        pageSize = e.detail.limit;
        search = e.detail.search;
        loadPeriods();
    }

    async function handleCreate() {
        createLoading = true;
        try {
            await periodsService.create({
                name: newPeriod.name,
                start_date: newPeriod.start_date,
                end_date: newPeriod.end_date
            });
            open = false;
            newPeriod = { name: '', start_date: '', end_date: '' };
            await loadPeriods();
            await loadPeriods();
            toast.success('Period created successfully');
        } catch (err) {
            toast.error((err as Error).message || "Failed to create period");
        } finally {
            createLoading = false;
        }
    }

    async function handleUpdate() {
        createLoading = true;
        try {
            await periodsService.update(editingPeriod.id, {
                name: editingPeriod.name,
                start_date: editingPeriod.start_date,
                end_date: editingPeriod.end_date
            });
            editOpen = false;
            await loadPeriods();
            editOpen = false;
            await loadPeriods();
            toast.success('Period updated successfully');
        } catch (err) {
            toast.error((err as Error).message || "Failed to update period");
        } finally {
            createLoading = false;
        }
    }

    function requestDelete(id: string) {
        deleteTargetId = id;
        showDeleteModal = true;
    }

    async function confirmDelete() {
        if (!deleteTargetId) return;
        deleting = true;
        try {
            await periodsService.delete(deleteTargetId);
            toast.success('Period deleted successfully');
            await loadPeriods();
            showDeleteModal = false;
        } catch (err) {
            toast.error((err as Error).message || "Failed to delete period");
        } finally {
            deleting = false;
        }
    }

    function openEdit(period: Period) {
        editingPeriod = {
            id: period.id ?? '',
            name: period.name,
            start_date: period.start_date.split('T')[0],
            end_date: period.end_date.split('T')[0]
        };
        editOpen = true;
    }
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight">Accounting Periods</h2>
			<p class="text-muted-foreground">Manage your fiscal periods</p>
		</div>
        <Button class="gap-2" onclick={() => open = true}>
			<Plus size={16} /> New Period
		</Button>



        {#if open}
            <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                <div class="bg-background rounded-lg border p-6 w-[400px] shadow-lg">
                    <div class="mb-4">
                        <h3 class="text-lg font-semibold">Create New Period</h3>
                        <p class="text-muted-foreground text-sm">Define the name and date range.</p>
                    </div>
                    
                    <div class="grid gap-4 py-4">
                        <div class="grid gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input id="name" bind:value={newPeriod.name} placeholder="e.g. January 2025" />
                        </div>
                        <div class="grid gap-2">
                            <Label htmlFor="start">Start Date</Label>
                            <Input id="start" type="date" bind:value={newPeriod.start_date} />
                        </div>
                        <div class="grid gap-2">
                            <Label htmlFor="end">End Date</Label>
                            <Input id="end" type="date" bind:value={newPeriod.end_date} />
                        </div>
                    </div>

                    <div class="flex justify-end gap-2 mt-4">
                        <Button variant="outline" onclick={() => open = false}>Cancel</Button>
                        <Button onclick={handleCreate} disabled={createLoading}>
                            {#if createLoading}
                                <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                            {/if}
                            Create
                        </Button>
                    </div>
                </div>
            </div>
        {/if}

        {#if editOpen}
            <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                <div class="bg-background rounded-lg border p-6 w-[400px] shadow-lg">
                    <div class="mb-4">
                        <h3 class="text-lg font-semibold">Edit Period</h3>
                        <p class="text-muted-foreground text-sm">Update the period details.</p>
                    </div>
                    
                    <div class="grid gap-4 py-4">
                        <div class="grid gap-2">
                            <Label htmlFor="edit_name">Name</Label>
                            <Input id="edit_name" bind:value={editingPeriod.name} placeholder="e.g. January 2025" />
                        </div>
                        <div class="grid gap-2">
                            <Label htmlFor="edit_start">Start Date</Label>
                            <Input id="edit_start" type="date" bind:value={editingPeriod.start_date} />
                        </div>
                        <div class="grid gap-2">
                            <Label htmlFor="edit_end">End Date</Label>
                            <Input id="edit_end" type="date" bind:value={editingPeriod.end_date} />
                        </div>
                    </div>

                    <div class="flex justify-end gap-2 mt-4">
                        <Button variant="outline" onclick={() => editOpen = false}>Cancel</Button>
                        <Button onclick={handleUpdate} disabled={createLoading}>
                            {#if createLoading}
                                <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                            {/if}
                            Update
                        </Button>
                    </div>
                </div>
            </div>
        {/if}
	</div>

	<Card>
		<CardContent class="pt-6">
			<DataTable
					data={periods}
					total={total}
					bind:page={pageIndex}
					bind:pageSize={pageSize}
					loading={loading}
					onchange={handleTableChange}
					searchPlaceholder="Search periods..."
				>
					{#snippet header()}
						<TableRow>
							<TableHead>Name</TableHead>
							<TableHead>Start Date</TableHead>
							<TableHead>End Date</TableHead>
							<TableHead>Status</TableHead>
                            <TableHead class="text-right">Actions</TableHead>
						</TableRow>
					{/snippet}
					{#snippet row(item: Period)}
						<TableRow>
							<TableCell class="font-medium">{item.name}</TableCell>
							<TableCell>{new Date(item.start_date).toLocaleDateString()}</TableCell>
							<TableCell>{new Date(item.end_date).toLocaleDateString()}</TableCell>
							<TableCell>
								<span
									class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
                                    {item.status === 'OPEN'
										? 'bg-green-100 text-green-800'
										: 'bg-gray-100 text-gray-800'}"
								>
									{item.status}
								</span>
							</TableCell>
                            <TableCell class="text-right">
                                <div class="flex justify-end gap-2">
                                    <Button variant="ghost" size="icon" onclick={() => openEdit(item)}>
                                        <Pencil size={16} />
                                    </Button>
                                    <Button variant="ghost" size="icon" class="text-destructive hover:bg-destructive/10" onclick={() => requestDelete(item.id!)}>
                                        <Trash2 size={16} />
                                    </Button>
                                </div>
                            </TableCell>
						</TableRow>
					{/snippet}
				</DataTable>
		</CardContent>
	</Card>
</div>

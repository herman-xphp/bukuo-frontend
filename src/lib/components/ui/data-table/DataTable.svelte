<script lang="ts">
	import { Input } from '$lib/components/ui/input';
	import { Button } from '$lib/components/ui/button';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from '$lib/components/ui/table';
	import { ChevronLeft, ChevronRight, Loader2, Search } from 'lucide-svelte';

    // Props using Svelte 5 runes
    let { 
        data = [], 
        total = 0, 
        page = $bindable(1), 
        pageSize = $bindable(10), 
        loading = false, 
        searchPlaceholder = "Search...",
        header, // Snippet
        row,    // Snippet for items
        onchange = (details: { page: number, limit: number, search: string }) => {}
    } = $props();

    let searchQuery = $state("");

    // Debounce search dispatch
    let timer: NodeJS.Timeout;
	const debouncedSearch = (e: Event) => {
        const target = e.target as HTMLInputElement;
        searchQuery = target.value;
		clearTimeout(timer);
		timer = setTimeout(() => {
			dispatchChange(1, searchQuery);
		}, 500);
	};

    function handlePageChange(newPage: number) {
        if (newPage < 1 || newPage > totalPages) return;
        page = newPage;
        dispatchChange(newPage, searchQuery);
    }

    function dispatchChange(newPage: number, q: string) {
        onchange({ page: newPage, limit: pageSize, search: q });
    }

    const totalPages = $derived(Math.ceil(total / pageSize) || 1);
    const startItem = $derived((page - 1) * pageSize + 1);
    const endItem = $derived(Math.min(page * pageSize, total));
</script>

<div class="space-y-4">
    <!-- Controls -->
    <div class="flex items-center justify-between">
        <!-- Page Size Selector -->
        <div class="flex items-center gap-2">
            <p class="text-sm text-muted-foreground">Show</p>
            <select
                bind:value={pageSize}
                onchange={() => {
                    page = 1;
                    dispatchChange(1, searchQuery);
                }}
                class="h-8 w-[70px] rounded-md border border-input bg-background px-2 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
                {#each [10, 25, 50, 100] as size}
                    <option value={size}>{size}</option>
                {/each}
            </select>
            <p class="text-sm text-muted-foreground">entries</p>
        </div>

        <!-- Search Bar -->
        <div class="relative w-64">
            <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
                type="search"
                placeholder={searchPlaceholder}
                class="pl-8 w-full"
                on:input={debouncedSearch}
            />
        </div>
    </div>

    <!-- Table -->
    <div class="rounded-md border overflow-hidden">
        <div class="overflow-x-auto">
            <Table>
                <TableHeader>
                    {@render header?.()}
                </TableHeader>
                <TableBody>
                    {#if loading}
                        <TableRow>
                            <TableCell colspan="100" class="h-24 text-center">
                                <div class="flex justify-center items-center gap-2 text-muted-foreground">
                                    <Loader2 class="h-4 w-4 animate-spin" />
                                    Loading...
                                </div>
                            </TableCell>
                        </TableRow>
                    {:else if data.length === 0}
                        <TableRow>
                             <TableCell colspan="100" class="h-24 text-center text-muted-foreground">
                                No results found.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each data as item}
                             {@render row?.(item)}
                        {/each}
                    {/if}
                </TableBody>
            </Table>
        </div>
    </div>

    <!-- Pagination -->
    <div class="flex items-center justify-between px-2">
        <div class="text-sm text-muted-foreground hidden sm:block">
            {#if total > 0}
                Showing <span class="font-medium">{startItem}</span> to <span class="font-medium">{endItem}</span> of <span class="font-medium">{total}</span> results
            {:else}
                No results
            {/if}
        </div>
        <div class="flex items-center space-x-2 w-full sm:w-auto justify-between sm:justify-end">
             <Button
                variant="outline"
                size="sm"
                onclick={() => handlePageChange(page - 1)}
                disabled={page <= 1 || loading}
            >
                <ChevronLeft class="h-4 w-4 mr-1" />
                Previous
            </Button>
             <div class="text-sm font-medium">
                Page {page} of {totalPages}
            </div>
            <Button
                variant="outline"
                size="sm"
                onclick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages || loading}
            >
                Next
                <ChevronRight class="h-4 w-4 ml-1" />
            </Button>
        </div>
    </div>
</div>

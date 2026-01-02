<script lang="ts">
	import { periodsService } from '$lib/services/periods';
    import { accountsService } from '$lib/services/accounts';
	import { onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
    import { Label } from '$lib/components/ui/label';
    import type { Period, Account, ClosingPreview } from '$lib/types';
	import {
		Card,
		CardContent,
		CardHeader,
		CardTitle,
		CardDescription
	} from '$lib/components/ui/card';
	import { Loader2, Lock } from 'lucide-svelte';

	let periods: Period[] = $state([]);
    let accounts: Account[] = $state([]);
    let selectedPeriodId = $state('');
    let retainedEarningsId = $state('');
    
    let preview: ClosingPreview | null = $state(null);
	let loading = $state(false);
    let previewLoading = $state(false);
	let closeLoading = $state(false);
	let error = $state('');
    let success = $state('');

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });

	onMount(async () => {
        loading = true;
		try {
            const [periodsRes, accountsRes] = await Promise.all([
			    periodsService.list(),
                accountsService.list()
            ]);
			periods = (Array.isArray(periodsRes.data) ? periodsRes.data : periodsRes.data.items || []).filter((p) => p.status === 'OPEN');
            accounts = (Array.isArray(accountsRes.data) ? accountsRes.data : accountsRes.data.items || []).filter((a) => a.type === 'EQUITY');
		} catch (err: any) {
			error = err.message;
		} finally {
            loading = false;
        }
	});

    async function handlePreview() {
        if (!selectedPeriodId) return;
        previewLoading = true;
        preview = null;
        error = '';
        try {
            const res = await periodsService.previewClosing(selectedPeriodId);
            preview = res.data as ClosingPreview;
        } catch (err: any) {
            error = err.message || 'Failed to preview closing';
        } finally {
            previewLoading = false;
        }
    }

    async function handleClose() {
        if (!selectedPeriodId || !retainedEarningsId) return;
        if (!confirm('Are you sure you want to close this period? This action cannot be easily undone.')) return;

        closeLoading = true;
        error = '';
        success = '';

        try {
            await periodsService.closePeriod({
                period_id: selectedPeriodId,
                retained_earnings_id: retainedEarningsId
            });
            success = "Period closed successfully!";
            preview = null;
            selectedPeriodId = '';
            
            // Refresh periods
            const res = await periodsService.list();
            periods = (Array.isArray(res.data) ? res.data : res.data.items || []).filter((p) => p.status === 'OPEN');

        } catch (err: any) {
            error = err.message || 'Failed to close period';
        } finally {
            closeLoading = false;
        }
    }
</script>

<div class="space-y-6 max-w-4xl mx-auto">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight">Close Period</h2>
			<p class="text-muted-foreground">Finalize accounting period and transfer net income to retained earnings</p>
		</div>
	</div>

    {#if success}
        <div class="bg-green-100 text-green-800 rounded-md p-4 mb-4">
            {success}
        </div>
    {/if}

	<Card>
		<CardHeader>
			<CardTitle>Closing Setup</CardTitle>
			<CardDescription>Select the period to close and the target account for retained earnings.</CardDescription>
		</CardHeader>
		<CardContent class="space-y-6">
            {#if loading}
                 <div class="flex justify-center py-4">
					<Loader2 class="h-6 w-6 animate-spin text-muted-foreground" />
				</div>
            {:else}
                <div class="grid gap-4 md:grid-cols-2">
                    <div class="space-y-2">
                        <Label>Period to Close</Label>
                        <select bind:value={selectedPeriodId} class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                            <option value="">Select a period</option>
                            {#each periods as period}
                                <option value={period.id}>{period.name}</option>
                            {/each}
                        </select>
                    </div>
                     <div class="space-y-2">
                        <Label>Retained Earnings Account</Label>
                         <select bind:value={retainedEarningsId} class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                            <option value="">Select an account</option>
                            {#each accounts as account}
                                <option value={account.id}>{account.code} - {account.name}</option>
                            {/each}
                        </select>
                    </div>
                </div>

                <Button on:click={handlePreview} disabled={!selectedPeriodId || previewLoading} variant="secondary" class="w-full">
                     {#if previewLoading}
                        <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                    {/if}
                    Preview Closing Entry
                </Button>
            {/if}
		</CardContent>
	</Card>

    {#if error}
        <div class="bg-destructive/15 text-destructive rounded-md p-4 text-center">
            {error}
        </div>
    {/if}

    {#if preview}
        <Card class="border-primary/50 bg-primary/5">
            <CardHeader>
                <CardTitle>Closing Entry Preview</CardTitle>
                <CardDescription>
                    Net Income to be transferred: <span class="font-bold font-mono text-foreground">{currencyFormatter.format(preview.net_income || 0)}</span>
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p class="text-sm text-muted-foreground mb-4">
                    This action will generate a closing journal entry that zeroes out all revenue and expense accounts, transferring the net difference to the selected Retained Earnings account.
                </p>
                <Button on:click={handleClose} disabled={closeLoading || !retainedEarningsId} class="w-full" size="lg">
                    {#if closeLoading}
                        <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                    {/if}
                    <Lock size={16} class="mr-2" /> Execute Closing
                </Button>
            </CardContent>
        </Card>
    {/if}
</div>

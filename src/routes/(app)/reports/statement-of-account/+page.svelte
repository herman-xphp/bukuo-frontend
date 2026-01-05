<script lang="ts">
	import { reportsService, contactsService } from '$lib/services/modules';
	import { onMount } from 'svelte';
	import type { StatementOfAccount, Contact } from '$lib/types';
	import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
	import {
		Card,
		CardContent
	} from '$lib/components/ui/card';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from '$lib/components/ui/table';
	import { Loader2, Printer, Search } from 'lucide-svelte';
    import { toast } from 'svelte-sonner';

    let startDate = $state(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]);
    let endDate = $state(new Date().toISOString().split('T')[0]);
    let customerId = $state('');

    let customers: Contact[] = $state([]);
	let reportData: StatementOfAccount | null = $state(null);
	let loading = $state(false);
    let loadingCustomers = $state(true);

	const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

    onMount(async () => {
        try {
            const res = await contactsService.list({ type: 'CUSTOMER' });
            if (res.data) {
                if (Array.isArray(res.data)) customers = res.data;
                else if ((res.data as any).items) customers = (res.data as any).items;
            }
        } catch (e) {
            console.error(e);
            toast.error("Failed to load customers");
        } finally {
            loadingCustomers = false;
        }
    });

	async function loadReport() {
        if (!customerId) {
            toast.error("Please select a customer");
            return;
        }
		loading = true;
		try {
			const res = await reportsService.statementOfAccount(customerId, startDate, endDate);
			reportData = res.data;
		} catch (err: any) {
			console.error(err);
			toast.error(err.message || 'Failed to load statement');
            reportData = null;
		} finally {
			loading = false;
		}
	}

    function printReport() {
        window.print();
    }

    const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
</script>

<div class="space-y-6">
	<div class="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
		<div>
			<h2 class="text-3xl font-bold tracking-tight">Statement of Account</h2>
			<p class="text-muted-foreground">Customer transaction history and running balance</p>
		</div>
        <div class="flex gap-2">
             <Button variant="outline" onclick={printReport} disabled={!reportData}>
                <Printer size={16} class="mr-2" /> Print / Export
            </Button>
        </div>
	</div>

    <!-- Filters -->
    <Card class="print:hidden">
        <CardContent class="p-4 grid md:grid-cols-4 gap-4 items-end">
            <div class="space-y-2 md:col-span-2">
                <Label>Customer</Label>
                <select class={selectClass} bind:value={customerId} disabled={loadingCustomers}>
                    <option value="" disabled selected>Select Customer</option>
                    {#each customers as c}
                        <option value={c.id}>{c.name}</option>
                    {/each}
                </select>
            </div>
            <div class="space-y-2">
                 <Label>Period</Label>
                 <div class="flex gap-2 items-center">
                    <Input type="date" bind:value={startDate} />
                    <span class="text-muted-foreground">-</span>
                    <Input type="date" bind:value={endDate} />
                 </div>
            </div>
            <div>
                 <Button on:click={loadReport} disabled={loading || loadingCustomers} class="w-full">
                    {#if loading}
                        <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                    {:else}
                        <Search class="mr-2 h-4 w-4" />
                    {/if}
                    View Statement
                </Button>
            </div>
        </CardContent>
    </Card>

    <!-- Report View -->
    {#if reportData}
        <div class="space-y-6 print:block">
            <!-- Header Info -->
            <Card>
                <CardContent class="p-6">
                    <div class="flex justify-between border-b pb-4 mb-4">
                        <div>
                             <h3 class="text-xl font-bold">{reportData.company.name}</h3>
                             <p class="text-sm text-muted-foreground">{reportData.company.address || ''}</p>
                             <p class="text-sm text-muted-foreground">{reportData.company.email || ''}</p>
                        </div>
                        <div class="text-right">
                            <h3 class="text-xl font-bold text-primary">Statement of Account</h3>
                            <p class="text-sm">Period: {dateFormatter.format(new Date(reportData.start_date))} - {dateFormatter.format(new Date(reportData.end_date))}</p>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-8 mb-6">
                        <div>
                            <p class="text-xs font-bold uppercase text-muted-foreground mb-1">To Customer</p>
                            <p class="font-bold text-lg">{reportData.customer.name}</p>
                            <p class="text-sm">{reportData.customer.address || 'No address'}</p>
                            <p class="text-sm">{reportData.customer.phone || ''}</p>
                        </div>
                        <div class="grid grid-cols-2 gap-4 text-sm bg-muted/20 p-4 rounded-md">
                            <div>
                                <p class="text-muted-foreground">Opening Balance</p>
                                <p class="font-bold">{currencyFormatter.format(reportData.opening_balance)}</p>
                            </div>
                             <div>
                                <p class="text-muted-foreground">Total Invoiced</p>
                                <p class="font-bold">{currencyFormatter.format(reportData.total_debit)}</p>
                            </div>
                             <div>
                                <p class="text-muted-foreground">Total Paid</p>
                                <p class="font-bold">{currencyFormatter.format(reportData.total_credit)}</p>
                            </div>
                             <div class="border-t pt-2 mt-1 col-span-2">
                                <p class="text-muted-foreground font-bold">Closing Balance</p>
                                <p class="font-bold text-xl text-primary">{currencyFormatter.format(reportData.closing_balance)}</p>
                            </div>
                        </div>
                    </div>

                    <!-- Transactions Table -->
                    <div class="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Reference</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead class="text-right">Debit</TableHead>
                                    <TableHead class="text-right">Credit</TableHead>
                                    <TableHead class="text-right">Balance</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow class="bg-muted/50 font-medium text-xs">
                                     <TableCell colSpan={5}>Opening Balance</TableCell>
                                     <TableCell class="text-right">{currencyFormatter.format(reportData.opening_balance)}</TableCell>
                                </TableRow>
                                {#each reportData.lines as line}
                                    <TableRow>
                                        <TableCell>{dateFormatter.format(new Date(line.date))}</TableCell>
                                        <TableCell class="font-mono text-xs">{line.transaction_no}</TableCell>
                                        <TableCell>{line.description}</TableCell>
                                        <TableCell class="text-right text-muted-foreground">
                                            {Number(line.debit) > 0 ? currencyFormatter.format(line.debit) : '-'}
                                        </TableCell>
                                        <TableCell class="text-right text-muted-foreground">
                                             {Number(line.credit) > 0 ? currencyFormatter.format(line.credit) : '-'}
                                        </TableCell>
                                        <TableCell class="text-right font-medium">
                                            {currencyFormatter.format(line.balance)}
                                        </TableCell>
                                    </TableRow>
                                {/each}
                                <TableRow class="font-bold bg-muted/20">
                                    <TableCell colSpan={3} class="text-right">Totals</TableCell>
                                    <TableCell class="text-right">{currencyFormatter.format(reportData.total_debit)}</TableCell>
                                    <TableCell class="text-right">{currencyFormatter.format(reportData.total_credit)}</TableCell>
                                    <TableCell class="text-right">{currencyFormatter.format(reportData.closing_balance)}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    {:else if !loading}
        <div class="text-center py-12 text-muted-foreground bg-muted/10 rounded-lg border border-dashed">
            <p>Select a customer and click "View Statement" to generate report.</p>
        </div>
    {/if}
</div>

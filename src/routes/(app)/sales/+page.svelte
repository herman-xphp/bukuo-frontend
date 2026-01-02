<script lang="ts">
    import { salesService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Card, CardContent } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, Plus, Search, FileText } from 'lucide-svelte';

    let invoices: any[] = $state([]);
    let loading = $state(true);
    let searchQuery = $state('');

    onMount(loadInvoices);

    async function loadInvoices() {
        loading = true;
        try {
            const res = await salesService.listInvoices();
            invoices = res.data || [];
        } catch (err: any) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    const filteredInvoices = $derived(invoices.filter(inv => 
        inv.invoice_number?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        inv.customer_name?.toLowerCase().includes(searchQuery.toLowerCase())
    ));

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

    function getStatusVariant(status: string) {
        switch (status) {
            case 'PAID': return 'default'; 
            case 'PARTIAL': return 'secondary';
            case 'DRAFT': return 'outline';
            case 'OVERDUE': return 'destructive';
            default: return 'outline';
        }
    }
</script>

<div class="space-y-6">
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Sales</h2>
            <p class="text-muted-foreground">Manage invoices and revenue</p>
        </div>
        <Button class="gap-2">
            <Plus size={16} /> Create Invoice
        </Button>
    </div>

    <div class="relative max-w-sm">
         <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
         <Input type="search" placeholder="Search invoices..." class="pl-8" bind:value={searchQuery} />
    </div>

    <Card>
        <CardContent class="p-0">
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead class="text-right">Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if loading}
                        <TableRow>
                            <TableCell colspan="6" class="h-24 text-center">
                                <Loader2 class="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                            </TableCell>
                        </TableRow>
                    {:else if filteredInvoices.length === 0}
                         <TableRow>
                            <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
                                No invoices found.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each filteredInvoices as invoice}
                            <TableRow>
                                <TableCell class="font-mono font-medium">{invoice.invoice_number}</TableCell>
                                <TableCell class="text-muted-foreground">{dateFormatter.format(new Date(invoice.date))}</TableCell>
                                <TableCell>{invoice.customer_name}</TableCell>
                                <TableCell class="text-right font-mono">{currencyFormatter.format(invoice.total_amount)}</TableCell>
                                <TableCell>
                                    <Badge variant={getStatusVariant(invoice.status)}>
                                        {invoice.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <Button variant="ghost" size="sm">View</Button>
                                </TableCell>
                            </TableRow>
                        {/each}
                    {/if}
                </TableBody>
            </Table>
        </CardContent>
    </Card>
</div>

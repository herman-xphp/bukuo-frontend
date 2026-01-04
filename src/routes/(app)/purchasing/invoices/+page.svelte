<script lang="ts">
    import { purchasingService, type PurchaseInvoice } from '$lib/services/purchasing';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardContent } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, Plus, Search, Eye } from 'lucide-svelte';
    import { Input } from '$lib/components/ui/input';

    let invoices: PurchaseInvoice[] = $state([]);
    let loading = $state(true);
    let searchQuery = $state('');

    onMount(async () => {
         await loadInvoices();
    });

    async function loadInvoices() {
        loading = true;
        try {
            const res = await purchasingService.listInvoices();
            if (res.data && Array.isArray(res.data)) {
                 invoices = res.data;
            } else if (res.data && (res.data as any).items) {
                 invoices = (res.data as any).items;
            } else {
                 invoices = [];
            }
        } catch (err) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

    const filteredInvoices = $derived(invoices.filter(i => 
        i.invoice_no.toLowerCase().includes(searchQuery.toLowerCase()) || 
        i.supplier_name?.toLowerCase().includes(searchQuery.toLowerCase())
    ));

    function getStatusVariant(status: string) {
        switch (status) {
            case 'APPROVED': return 'default';
            case 'PAID': return 'default';
            case 'DRAFT': return 'outline';
            case 'OVERDUE': return 'destructive';
            case 'PARTIAL': return 'secondary';
            default: return 'outline';
        }
    }
</script>

<div class="space-y-6">
    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Purchase Invoices</h2>
            <p class="text-muted-foreground">Manage bills from suppliers</p>
        </div>
        <Button href="/purchasing/invoices/create" class="gap-2">
            <Plus size={16} /> New Invoice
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
                        <TableHead>Due Date</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead class="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if loading}
                        <TableRow>
                             <TableCell colspan="7" class="h-24 text-center">
                                <Loader2 class="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                            </TableCell>
                        </TableRow>
                    {:else if filteredInvoices.length === 0}
                         <TableRow>
                            <TableCell colspan="7" class="h-24 text-center text-muted-foreground">
                                No invoices found.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each filteredInvoices as invoice}
                            <TableRow>
                                <TableCell class="font-mono font-medium">{invoice.invoice_no}</TableCell>
                                <TableCell>{dateFormatter.format(new Date(invoice.invoice_date))}</TableCell>
                                <TableCell>{dateFormatter.format(new Date(invoice.due_date))}</TableCell>
                                <TableCell>{invoice.supplier_name || 'Unknown'}</TableCell>
                                <TableCell>{currencyFormatter.format(invoice.total)}</TableCell>
                                <TableCell>
                                    <Badge variant={getStatusVariant(invoice.status)}>{invoice.status}</Badge>
                                </TableCell>
                                <TableCell class="text-right">
                                    <Button variant="ghost" size="icon" href={`/purchasing/invoices/${invoice.id}`}>
                                        <Eye size={16} />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        {/each}
                    {/if}
                </TableBody>
            </Table>
        </CardContent>
    </Card>
</div>

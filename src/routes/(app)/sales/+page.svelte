<script lang="ts">
    import { salesService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Card, CardContent } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, Plus, Search, FileText, Printer, Share2, Trash2, Eye } from 'lucide-svelte';
    import { printReceipt, generateWhatsAppLink } from '$lib/utils/receipt'; // Import shared utils
    import { toast } from 'svelte-sonner';
    import ConfirmationModal from '$lib/components/ui/ConfirmationModal.svelte';

    let invoices: any[] = $state([]);
    let loading = $state(true);
    let searchQuery = $state('');
    
    // Void Modal State
    let showVoidModal = $state(false);
    let voidTarget: any = $state(null);
    let voiding = $state(false);

    onMount(loadInvoices);

    async function loadInvoices() {
        loading = true;
        try {
            const res = await salesService.listInvoices();
            invoices = res.data || [];
        } catch (err: any) {
            console.error(err);
            toast.error('Failed to load invoices');
        } finally {
            loading = false;
        }
    }

    const filteredInvoices = $derived(invoices.filter(inv => 
        inv.invoice_no?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        inv.customer?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    ));

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

    function getStatusVariant(status: string) {
        switch (status) {
            case 'PAID': return 'default'; 
            case 'PARTIAL': return 'secondary';
            case 'DRAFT': return 'outline';
            case 'OVERDUE': return 'destructive';
            case 'COMPLETED': return 'default'; // Treat COMPLETED as PAID (primary color)
            case 'CANCELLED': return 'destructive';
            default: return 'outline';
        }
    }

    function formatDate(dateStr: string) {
        if (!dateStr) return '-';
        try {
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return 'Invalid Date';
            return dateFormatter.format(d);
        } catch (e) {
            return 'Error';
        }
    }

    async function handlePrintAction(simpleInvoice: any) {
        if (!simpleInvoice || !simpleInvoice.id) return;
        loading = true;
        try {
            const res: any = await salesService.getInvoice(simpleInvoice.id);
            const invoice = res.data || simpleInvoice;
            printReceipt(invoice);
        } catch (e) {
            console.error(e);
            toast.error('Failed to load invoice details');
        } finally {
            loading = false;
        }
    }

    function handleShare(invoice: any) {
        const url = generateWhatsAppLink(invoice);
        window.open(url, '_blank');
    }

    function requestVoid(invoice: any) {
        voidTarget = invoice;
        showVoidModal = true;
    }

    async function confirmVoid() {
        if (!voidTarget) return;
        
        voiding = true;
        try {
            await salesService.voidInvoice(voidTarget.id);
            toast.success(`Invoice ${voidTarget.invoice_no} voided`);
            await loadInvoices();
            showVoidModal = false;
        } catch (e: any) {
            console.error(e);
            toast.error(e.message || 'Failed to void invoice');
        } finally {
            voiding = false;
        }
    }
</script>

<div class="space-y-6">
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Sales</h2>
            <p class="text-muted-foreground">Manage invoices and revenue</p>
        </div>
        <Button class="gap-2" href="/sales/create">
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
                        <TableHead class="text-right">Actions</TableHead>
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
                                <TableCell class="font-mono font-medium">{invoice.invoice_no}</TableCell>
                                <TableCell class="text-muted-foreground">{formatDate(invoice.created_at || invoice.invoice_date)}</TableCell>
                                <TableCell>{invoice.customer?.name || 'Walk-in'}</TableCell>
                                <TableCell class="text-right font-mono">{currencyFormatter.format(invoice.total)}</TableCell>
                                <TableCell>
                                    <Badge variant={getStatusVariant(invoice.status)}>
                                        {invoice.status}
                                    </Badge>
                                </TableCell>
                                <TableCell class="text-right">
                                    <div class="flex justify-end gap-1">
                                        <Button variant="ghost" size="icon" class="h-8 w-8" href={`/sales/${invoice.id}`} title="View Details">
                                            <Eye size={16} />
                                        </Button>
                                        {#if invoice.status !== 'CANCELLED'}
                                            <Button variant="ghost" size="icon" class="h-8 w-8 text-destructive hover:text-destructive" onclick={() => requestVoid(invoice)} title="Void Invoice">
                                                <Trash2 size={16} />
                                            </Button>
                                        {/if}
                                        <Button variant="ghost" size="icon" class="h-8 w-8" onclick={() => handleShare(invoice)} title="Share via WhatsApp">
                                            <Share2 size={16} />
                                        </Button>
                                        <Button variant="ghost" size="icon" class="h-8 w-8" onclick={() => handlePrintAction(invoice)} title="Print Receipt">
                                            <Printer size={16} />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        {/each}
                    {/if}
                </TableBody>
            </Table>
        </CardContent>
    </Card>

    <ConfirmationModal 
        bind:open={showVoidModal}
        title="Void Invoice"
        description={`Are you sure you want to void invoice ${voidTarget?.invoice_no}? This will cancel the transaction and reverse stock movements. This action cannot be undone.`}
        confirmText="Void Invoice"
        variant="destructive"
        loading={voiding}
        onConfirm={confirmVoid}
    />
</div>

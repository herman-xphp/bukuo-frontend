<script lang="ts">
    import { salesService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Card, CardContent } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, Plus, Search, FileText, Printer, Share2, Trash2, Eye, Receipt, FileStack, ShoppingBag } from 'lucide-svelte';
    import { printReceipt, generateWhatsAppLink } from '$lib/utils/receipt'; 
    import { toast } from 'svelte-sonner';
    import { formatDate, formatCurrency } from '$lib/utils';
    import ConfirmationModal from '$lib/components/ui/ConfirmationModal.svelte';
    import { Tabs, TabsList, TabsTrigger, TabsContent } from '$lib/components/ui/tabs';
    import QuotationTable from '$lib/components/sales/QuotationTable.svelte';
    import SalesOrderTable from '$lib/components/sales/SalesOrderTable.svelte';
    import type { Invoice, SalesOrder, SalesQuotation } from '$lib/types';

    let activeTab = $state('invoices');
    let invoices: Invoice[] = $state([]);
    let quotations: SalesQuotation[] = $state([]);
    let orders: SalesOrder[] = $state([]);
    let loading = $state(true);
    let searchQuery = $state('');
    
    // Void Modal State
    let showVoidModal = $state(false);
    let voidTarget: any = $state(null);
    let voiding = $state(false);



    onMount(() => {
        loadData();
    });

    async function loadData() {
        loading = true;
        try {
            if (activeTab === 'invoices') {
                const res = await salesService.listInvoices();
                invoices = res.data || [];
            } else if (activeTab === 'quotations') {
                const res = await salesService.listQuotations();
                quotations = res.data || [];
            } else if (activeTab === 'orders') {
                const res = await salesService.listOrders();
                orders = res.data || [];
            }
        } catch (err: any) {
            console.error(err);
            toast.error(`Failed to load ${activeTab}`);
        } finally {
            loading = false;
        }
    }

    $effect(() => {
        if (activeTab) loadData();
    });

    const filteredInvoices = $derived(invoices.filter(inv => 
        inv.invoice_no?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        inv.customer_name?.toLowerCase().includes(searchQuery.toLowerCase())
    ));

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

    function getStatusVariant(status: string) {
        if (!status) return 'outline';
        const s = status.toUpperCase();
        switch (s) {
            case 'PAID': return 'success'; 
            case 'COMPLETE': return 'success'; // Handle COMPLETE
            case 'COMPLETED': return 'success'; // Handle COMPLETED just in case
            case 'PARTIAL': return 'secondary';
            case 'PENDING': return 'secondary';
            case 'DRAFT': return 'outline';
            case 'OVERDUE': return 'destructive';
            case 'CANCELLED': return 'destructive';
            default: return 'outline';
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
            toast.success(`Invoice ${voidTarget.invoice_number} voided`);
            await loadData();
            showVoidModal = false;
        } catch (e: any) {
            console.error(e);
            toast.error(e.message || 'Failed to void invoice');
        } finally {
            voiding = false;
        }
    }

    function getCreateLink() {
        switch (activeTab) {
            case 'quotations': return '/sales/quotations/create';
            case 'orders': return '/sales/orders/create';
            default: return '/sales/create';
        }
    }

    function getCreateLabel() {
        switch (activeTab) {
            case 'quotations': return 'Create Quotation';
            case 'orders': return 'Create Sales Order';
            default: return 'Create Invoice';
        }
    }
</script>

<div class="space-y-6">
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Sales</h2>
            <p class="text-muted-foreground">Manage quotations, orders, and invoices</p>
        </div>
        <div class="flex items-center gap-2">
            {#if activeTab === 'invoices'}
                <Button variant="outline" class="gap-2" href="/sales/payments/receive">
                    <Receipt size={16} /> Receive Payment
                </Button>
            {/if}
            <Button class="gap-2" href={getCreateLink()}>
                <Plus size={16} /> {getCreateLabel()}
            </Button>
        </div>
    </div>

    <Tabs value={activeTab} onValueChange={(v: string) => activeTab = v} class="w-full space-y-4">
        <div class="flex flex-col md:flex-row gap-4 items-center justify-between">
            <TabsList>
                <TabsTrigger value="invoices">Invoices</TabsTrigger>
                <TabsTrigger value="quotations">Quotations</TabsTrigger>
                <TabsTrigger value="orders">Sales Orders</TabsTrigger>
            </TabsList>
            
            <div class="relative w-full md:max-w-sm">
                 <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                 <Input type="search" placeholder={`Search ${activeTab}...`} class="pl-8" bind:value={searchQuery} />
            </div>
        </div>

        <TabsContent value="invoices">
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
                                        <TableCell class="text-muted-foreground">{formatDate(invoice.invoice_date)}</TableCell>
                                        <TableCell>{invoice.customer_name || 'Walk-in'}</TableCell>
                                        <TableCell class="text-right font-mono">{formatCurrency(invoice.total)}</TableCell>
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
        </TabsContent>

        <TabsContent value="quotations">
            <Card>
                <CardContent class="p-0">
                    <QuotationTable {quotations} {loading} onRefresh={loadData} />
                </CardContent>
            </Card>
        </TabsContent>

        <TabsContent value="orders">
            <Card>
                <CardContent class="p-0">
                    <SalesOrderTable {orders} {loading} onRefresh={loadData} />
                </CardContent>
            </Card>
        </TabsContent>
    </Tabs>

    <ConfirmationModal 
        bind:open={showVoidModal}
        title="Void Invoice"
        description={`Are you sure you want to void invoice ${voidTarget?.invoice_number}? This will cancel the transaction and reverse stock movements. This action cannot be undone.`}
        confirmText="Void Invoice"
        variant="destructive"
        loading={voiding}
        onConfirm={confirmVoid}
    />
</div>

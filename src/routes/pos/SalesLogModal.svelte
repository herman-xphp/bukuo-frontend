Error: Not found: /sales/quotations/539adf23-ba81-4135-afe1-7a625ee0b082
    SvelteKitError index.js:47
    navigate client.js:1600
    _start_router client.js:2571
    _start_router client.js:2462
    start client.js:372
    async* sales:10095
    promise callback* sales:10094
app.js:108:41
<script lang="ts">
    import { salesService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '$lib/components/ui/dialog';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Button } from '$lib/components/ui/button';
    import { Loader2, RefreshCw, Printer, X } from 'lucide-svelte';
    import { Badge } from '$lib/components/ui/badge';
    import { cn } from '$lib/utils';

    // Props
    let { open = $bindable(false) } = $props();

    let invoices: any[] = $state([]);
    let loading = $state(false);

    // Formatter
    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'short', timeStyle: 'short' });
    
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

    async function handlePrint(simpleInvoice: any) {
        if (!simpleInvoice || !simpleInvoice.id) return;
        
        loading = true;
        try {
            const res: any = await salesService.getInvoice(simpleInvoice.id);
            const invoice = res.data || simpleInvoice;
            const lines = invoice.lines || [];

            const printWindow = window.open('', '_blank', 'width=400,height=600');
            if (printWindow) {
                const html = `
                    <html>
                    <head>
                        <title>Receipt ${invoice.invoice_no}</title>
                        <style>
                            body { font-family: 'Courier New', monospace; padding: 10px; width: 300px; margin: 0 auto; color: #000; }
                            .header { text-align: center; margin-bottom: 20px; border-bottom: 1px dashed #000; padding-bottom: 10px; }
                            .store-name { font-size: 1.25em; font-weight: bold; text-transform: uppercase; }
                            .address { font-size: 0.8em; margin-top: 5px; }
                            .meta { font-size: 0.8em; margin-bottom: 10px; }
                            .meta div { display: flex; justify-content: space-between; }
                            .lines { width: 100%; border-collapse: collapse; font-size: 0.85em; margin-bottom: 10px; }
                            .lines th { text-align: left; border-bottom: 1px dashed #000; font-weight: normal; padding: 2px 0; }
                            .lines td { padding: 4px 0; vertical-align: top; }
                            .text-right { text-align: right; }
                            .totals { margin-top: 10px; border-top: 1px dashed #000; padding-top: 5px; font-size: 0.9em; }
                            .row { display: flex; justify-content: space-between; margin-bottom: 2px; }
                            .grand-total { font-weight: bold; font-size: 1.1em; margin-top: 5px; border-top: 1px double #000; padding-top: 5px; }
                            .footer { text-align: center; margin-top: 20px; font-size: 0.75em; border-top: 1px dashed #000; padding-top: 10px; }
                        </style>
                    </head>
                    <body onload="setTimeout(function(){ window.print(); window.close(); }, 500)">
                        <div class="header">
                            <div class="store-name">BUKUO STORE</div>
                            <div class="address">Jalan Teknologi Digital No. 1<br>Jakarta Selatan</div>
                        </div>
                        <div class="meta">
                            <div><span>Date:</span> <span>${formatDate(invoice.created_at || invoice.invoice_date)}</span></div>
                            <div><span>No:</span> <span>${invoice.invoice_no}</span></div>
                            <div><span>Cashier:</span> <span>Admin</span></div>
                            <div><span>Cust:</span> <span>${invoice.customer?.name || 'Walk-in'}</span></div>
                        </div>
                        
                        <table class="lines">
                            <thead>
                                <tr>
                                    <th style="width: 45%">Item</th>
                                    <th class="text-right" style="width: 15%">Qty</th>
                                    <th class="text-right" style="width: 20%">Price</th>
                                    <th class="text-right" style="width: 20%">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${lines.map((line: any) => `
                                    <tr>
                                        <td>${line.description || 'Item'}</td>
                                        <td class="text-right">${parseFloat(line.quantity)}</td>
                                        <td class="text-right">${parseInt(line.unit_price).toLocaleString('id-ID')}</td>
                                        <td class="text-right">${parseInt(line.line_total || (line.quantity * line.unit_price)).toLocaleString('id-ID')}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>

                        <div class="totals">
                            <div class="row">
                                <span>Subtotal</span>
                                <span>${currencyFormatter.format(invoice.subtotal || invoice.total)}</span>
                            </div>
                            <div class="row grand-total">
                                <span>TOTAL</span>
                                <span>${currencyFormatter.format(invoice.total)}</span>
                            </div>
                        </div>

                        <div class="footer">Thank you! @bukuo.id</div>
                    </body>
                    </html>
                `;
                printWindow.document.write(html);
                printWindow.document.close();
            }
        } catch (e) {
            console.error(e);
            alert("Print failed");
        } finally {
            loading = false;
        }
    }

    async function loadInvoices() {
        loading = true;
        try {
            const res = await salesService.listInvoices();
            const responseData = res.data as any;
            
            if (Array.isArray(responseData)) {
                 invoices = responseData.slice(0, 10);
            } else if (responseData && Array.isArray(responseData.data)) {
                 invoices = responseData.data.slice(0, 10);
            } else if (responseData && Array.isArray(responseData.items)) {
                 invoices = responseData.items.slice(0, 10);
            } else if (responseData && responseData.data && Array.isArray(responseData.data.items)) {
                 invoices = responseData.data.items.slice(0, 10);
            }
        } catch (err) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    $effect(() => {
        if (open) loadInvoices();
    });
</script>

<Dialog bind:open>
    <DialogContent class="w-[95vw] max-w-5xl h-[85vh] p-0 gap-0 overflow-hidden flex flex-col">
        <DialogHeader class="p-6 border-b shrink-0 bg-muted/5">
            <DialogTitle class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <span class="text-2xl font-bold">Recent Transactions</span>
                    <Button variant="outline" size="icon" onclick={loadInvoices} disabled={loading} class="h-10 w-10">
                        <RefreshCw size={20} class={loading ? 'animate-spin' : ''} />
                    </Button>
                </div>
            </DialogTitle>
            <p class="text-muted-foreground text-base mt-2">
                List of recent sales transactions. Use the Print button to reprint receipts.
            </p>
        </DialogHeader>

        <div class="flex-1 overflow-auto p-4 md:p-6 bg-background">
            <Table>
                <TableHeader>
                    <TableRow class="hover:bg-transparent border-b-2">
                        <TableHead class="w-[180px] text-base font-bold">Invoice #</TableHead>
                        <TableHead class="w-[180px] text-base font-bold">Date</TableHead>
                        <TableHead class="text-base font-bold">Customer</TableHead>
                        <TableHead class="text-right text-base font-bold w-[150px]">Amount</TableHead>
                        <TableHead class="text-center text-base font-bold w-[120px]">Status</TableHead>
                        <TableHead class="text-right text-base font-bold w-[100px]">Print</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if loading && invoices.length === 0}
                        <TableRow>
                            <TableCell colspan="6" class="h-48 text-center">
                                <Loader2 class="mx-auto h-10 w-10 animate-spin text-muted-foreground" />
                            </TableCell>
                        </TableRow>
                    {:else if invoices.length === 0}
                         <TableRow>
                            <TableCell colspan="6" class="h-48 text-center text-lg text-muted-foreground">
                                No recent transactions found.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each invoices as invoice}
                            <TableRow class="group h-16 hover:bg-muted/50 data-[state=selected]:bg-muted">
                                <TableCell class="font-mono text-sm font-medium">{invoice.invoice_no}</TableCell>
                                <TableCell class="text-sm">{formatDate(invoice.created_at || invoice.invoice_date)}</TableCell>
                                <TableCell class="text-sm font-medium">{invoice.customer?.name || 'Walk-in'}</TableCell>
                                <TableCell class="text-right font-bold text-sm">
                                    {currencyFormatter.format(invoice.total)}
                                </TableCell>
                                <TableCell class="text-center">
                                    <Badge variant="outline" class={cn("text-xs px-2.5 py-1 rounded-md border-0 font-bold shadow-sm tracking-wide", 
                                        (invoice.status === 'PAID' || invoice.status === 'COMPLETED') ? "bg-emerald-600 text-white hover:bg-emerald-700" : 
                                        invoice.status === 'CANCELLED' ? "bg-red-600 text-white hover:bg-red-700" :
                                        "bg-secondary text-secondary-foreground"
                                    )}>
                                        {invoice.status}
                                    </Badge>
                                </TableCell>
                                <TableCell class="text-right">
                                    <Button variant="ghost" size="icon" class="h-10 w-10 rounded-full hover:bg-primary/10 hover:text-primary transition-colors" title="Reprint" onclick={() => handlePrint(invoice)} disabled={loading}>
                                        <Printer size={20} />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        {/each}
                    {/if}
                </TableBody>
            </Table>
        </div>
        
        <DialogFooter class="p-4 border-t bg-muted/5 shrink-0">
             <Button variant="outline" size="lg" class="w-full md:w-auto min-w-[120px] h-12 text-base" onclick={() => open = false}>
                Close
             </Button>
        </DialogFooter>
    </DialogContent>
</Dialog>

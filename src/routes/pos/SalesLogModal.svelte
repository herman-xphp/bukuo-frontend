<script lang="ts">
    import { salesService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Dialog, DialogContent, DialogHeader, DialogTitle } from '$lib/components/ui/dialog';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Button } from '$lib/components/ui/button';
    import { Loader2, RefreshCw, Printer } from 'lucide-svelte';
    import { Badge } from '$lib/components/ui/badge';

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
            // Fetch full details for lines
            const res: any = await salesService.getInvoice(simpleInvoice.id);
            const invoice = res.data || simpleInvoice;
            const lines = invoice.lines || []; // Fallback if still empty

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
                            ${invoice.tax_amount > 0 ? `
                            <div class="row">
                                <span>Tax</span>
                                <span>${currencyFormatter.format(invoice.tax_amount)}</span>
                            </div>` : ''}
                            ${invoice.discount_amount > 0 ? `
                            <div class="row">
                                <span>Discount</span>
                                <span>-${currencyFormatter.format(invoice.discount_amount)}</span>
                            </div>` : ''}
                            <div class="row grand-total">
                                <span>TOTAL</span>
                                <span>${currencyFormatter.format(invoice.total)}</span>
                            </div>
                             <!-- Optional: Payment Details if available -->
                        </div>

                        <div class="footer">
                            Thank you for your visit!<br>
                            Follow us @bukuo.id
                        </div>
                    </body>
                    </html>
                `;
                printWindow.document.write(html);
                printWindow.document.close();
            }
        } catch (e) {
            console.error("Print failed:", e);
            alert("Failed to load invoice details for printing.");
        } finally {
            loading = false;
        }
    }

    async function loadInvoices() {
        loading = true;
        try {
            // Fetch invoices (assuming limit 10 or default pagination)
            // Ideally we'd have a specific endpoint or params for "recent"
            const res = await salesService.listInvoices();
            console.log("Sales Log Response:", res);
            // Force cast to any to handle flexible response structure
            const responseData = res.data as any;
            
            if (Array.isArray(responseData)) {
                 invoices = responseData.slice(0, 10);
            } else if (responseData && Array.isArray(responseData.data)) { // Check for nested data.data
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

    // Load when opened
    $effect(() => {
        if (open) {
            loadInvoices();
        }
    });
</script>

<Dialog bind:open>
    <DialogContent class="sm:max-w-[700px]">
        <DialogHeader>
            <DialogTitle class="flex items-center gap-2">
                Recent Transactions
                <Button variant="ghost" size="icon" onclick={loadInvoices} disabled={loading}>
                    <RefreshCw size={16} class={loading ? 'animate-spin' : ''} />
                </Button>
            </DialogTitle>
            <p class="text-sm text-muted-foreground">
                View the last 10 transactions processed at this terminal.
            </p>
        </DialogHeader>

        <div class="max-h-[60vh] overflow-y-auto border rounded-md">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Cashier</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead class="text-right">Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead class="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if loading && invoices.length === 0}
                        <TableRow>
                            <TableCell colspan="7" class="h-24 text-center">
                                <Loader2 class="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                            </TableCell>
                        </TableRow>
                    {:else if invoices.length === 0}
                         <TableRow>
                            <TableCell colspan="7" class="h-24 text-center text-muted-foreground">
                                No recent transactions found.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each invoices as invoice}
                            <TableRow>
                                <TableCell class="font-mono text-xs">{invoice.invoice_no}</TableCell>
                                <TableCell class="text-xs">{formatDate(invoice.created_at || invoice.invoice_date)}</TableCell>
                                <TableCell class="text-xs font-medium">{invoice.created_by_name || invoice.notes?.match(/Cashier: (.+)/)?.[1] || '-'}</TableCell>
                                <TableCell class="text-xs">{invoice.customer?.name || 'Walk-in'}</TableCell>
                                <TableCell class="text-right font-medium text-xs">
                                    {currencyFormatter.format(invoice.total)}
                                </TableCell>
                                <TableCell>
                                    <Badge variant={invoice.status === 'PAID' ? 'default' : 'secondary'} class="text-[10px] px-1.5 py-0.5 h-auto">
                                        {invoice.status}
                                    </Badge>
                                </TableCell>
                                <TableCell class="text-right">
                                    <Button variant="ghost" size="icon" class="h-6 w-6" title="Reprint" onclick={() => handlePrint(invoice)} disabled={loading}>
                                        <Printer size={12} />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        {/each}
                    {/if}
                </TableBody>
            </Table>
        </div>
    </DialogContent>
</Dialog>

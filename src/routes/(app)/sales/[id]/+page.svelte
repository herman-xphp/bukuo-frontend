<script lang="ts">
    import { page } from '$app/stores';
    import { salesService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardHeader, CardTitle, CardContent } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, ArrowLeft, Printer, Share2 } from 'lucide-svelte';
    import { printReceipt, generateWhatsAppLink } from '$lib/utils/receipt';
    import { toast } from 'svelte-sonner';
    import { formatDate, formatCurrency } from '$lib/utils';

    const id = $page.params.id;
    let invoice: any = $state(null);
    let loading = $state(true);

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

    onMount(async () => {
        try {
            const res = await salesService.getInvoice(id);
            invoice = res.data;
        } catch (err: any) {
            console.error(err);
            toast.error('Failed to load invoice details');
        } finally {
            loading = false;
        }
    });

    function getStatusVariant(status: string) {
        if (!status) return 'outline';
        const s = status.toUpperCase();
        switch (s) {
            case 'PAID': return 'success';
            case 'COMPLETE': return 'success';
            case 'COMPLETED': return 'success';
            case 'PARTIAL': return 'secondary';
            case 'PENDING': return 'secondary';
            case 'DRAFT': return 'outline';
            case 'OVERDUE': return 'destructive';
            case 'CANCELLED': return 'destructive';
            default: return 'outline';
        }
    }
</script>

<div class="space-y-6">
    <div class="flex items-center gap-4">
        <Button variant="outline" size="icon" href="/sales">
            <ArrowLeft size={16} />
        </Button>
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Invoice Detail</h2>
            <p class="text-muted-foreground">{invoice?.invoice_no || 'Loading...'}</p>
        </div>
    </div>

    {#if loading}
        <div class="flex justify-center py-12">
            <Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    {:else if invoice}
        <div class="grid gap-6 md:grid-cols-3">
            <Card class="md:col-span-2">
                <CardHeader>
                    <CardTitle>Items</CardTitle>
                </CardHeader>
                <CardContent class="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Product</TableHead>
                                <TableHead class="text-right">Qty</TableHead>
                                <TableHead class="text-right">Price</TableHead>
                                <TableHead class="text-right">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {#each invoice.lines || [] as line}
                                <TableRow>
                                    <TableCell>{line.product?.name || 'Unknown Product'}</TableCell>
                                    <TableCell class="text-right">{line.quantity}</TableCell>
                                    <TableCell class="text-right">{formatCurrency(line.unit_price)}</TableCell>
                                    <TableCell class="text-right font-medium">{formatCurrency(line.total)}</TableCell>
                                </TableRow>
                            {/each}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <div class="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Summary</CardTitle>
                    </CardHeader>
                    <CardContent class="space-y-4">
                        <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Status</span>
                            <Badge variant={getStatusVariant(invoice.status)}>{invoice.status}</Badge>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Date</span>
                            <span>{formatDate(invoice.invoice_date)}</span>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Customer</span>
                            <span>{invoice.customer?.name || 'Walk-in'}</span>
                        </div>
                        <div class="border-t pt-4 flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>{formatCurrency(invoice.total)}</span>
                        </div>
                        <div class="pt-4 grid grid-cols-2 gap-2">
                             <Button variant="outline" class="w-full gap-2" onclick={() => printReceipt(invoice)}>
                                <Printer size={16} /> Print
                            </Button>
                            <Button variant="outline" class="w-full gap-2" onclick={() => window.open(generateWhatsAppLink(invoice), '_blank')}>
                                <Share2 size={16} /> Share
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    {/if}
</div>

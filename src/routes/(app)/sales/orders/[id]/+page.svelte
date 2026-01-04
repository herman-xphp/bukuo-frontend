<script lang="ts">
    import { page } from '$app/stores';
    import { salesService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardHeader, CardTitle, CardContent } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, ArrowLeft, Printer, Share2, CheckCircle, XCircle, FileText } from 'lucide-svelte';
    import { printReceipt, generateWhatsAppLink } from '$lib/utils/receipt';
    import { toast } from 'svelte-sonner';
    import { formatDate, formatCurrency } from '$lib/utils';
    import { goto } from '$app/navigation';

    const id = $page.params.id;
    let order: any = $state(null);
    let loading = $state(true);
    let processing = $state(false);

    onMount(loadData);

    async function loadData() {
        loading = true;
        try {
            const res = await salesService.getOrder(id);
            order = res.data;
        } catch (err: any) {
            console.error(err);
            toast.error('Failed to load order details');
        } finally {
            loading = false;
        }
    }

    async function handleConfirm() {
        if (!confirm('Confirm this Sales Order?')) return;
        processing = true;
        try {
            await salesService.confirmOrder(id);
            toast.success('Order confirmed!');
            await loadData();
        } catch (e: any) {
            toast.error(e.message || 'Failed to confirm');
        } finally {
            processing = false;
        }
    }

    async function handleCancel() {
        if (!confirm('Cancel this Sales Order?')) return;
        processing = true;
        try {
            await salesService.cancelOrder(id);
            toast.success('Order cancelled.');
            await loadData();
        } catch (e: any) {
            toast.error(e.message || 'Failed to cancel');
        } finally {
            processing = false;
        }
    }
    
    function createInvoice() {
        goto(`/sales/create?order_id=${id}`);
    }

    function getStatusVariant(status: string) {
        if (!status) return 'outline';
        const s = status.toUpperCase();
        switch (s) {
            case 'CONFIRMED': return 'success';
            case 'COMPLETED': return 'success';
            case 'SENT': return 'secondary';
            case 'PENDING': return 'secondary';
            case 'DRAFT': return 'outline';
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
            <h2 class="text-3xl font-bold tracking-tight">Sales Order Detail</h2>
            <p class="text-muted-foreground">{order?.order_no || 'Loading...'}</p>
        </div>
    </div>

    {#if loading}
        <div class="flex justify-center py-12">
            <Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    {:else if order}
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
                            {#each order.lines || [] as line}
                                <TableRow>
                                    <TableCell>
                                        <div class="font-medium">{line.product_name || 'Unknown'}</div>
                                        <div class="text-xs text-muted-foreground">{line.description || line.product_code}</div>
                                    </TableCell>
                                    <TableCell class="text-right">{line.quantity}</TableCell>
                                    <TableCell class="text-right">{formatCurrency(line.unit_price)}</TableCell>
                                    <TableCell class="text-right font-medium">{formatCurrency(line.line_total)}</TableCell>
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
                            <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Order Date</span>
                            <span>{formatDate(order.order_date)}</span>
                        </div>
                         {#if order.delivery_date}
                            <div class="flex justify-between text-sm">
                                <span class="text-muted-foreground">Delivery Date</span>
                                <span>{formatDate(order.delivery_date)}</span>
                            </div>
                        {/if}
                        <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Customer</span>
                            <span>{order.customer_name || 'Generic'}</span>
                        </div>
                        <div class="border-t pt-4 flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>{formatCurrency(order.total)}</span>
                        </div>

                        <!-- Actions -->
                        <div class="pt-4 flex flex-col gap-2">
                             {#if order.status === 'PENDING' || order.status === 'DRAFT'}
                                <Button class="w-full gap-2 bg-green-600 hover:bg-green-700" onclick={handleConfirm} disabled={processing}>
                                    <CheckCircle size={16} /> Confirm Order
                                </Button>
                             {/if}

                             {#if order.status === 'CONFIRMED'}
                                <Button class="w-full gap-2" onclick={createInvoice} disabled={processing}>
                                    <FileText size={16} /> Create Invoice
                                </Button>
                             {/if}

                             {#if order.status !== 'CANCELLED' && order.status !== 'COMPLETED'}
                                <Button variant="outline" class="w-full gap-2 text-red-600 hover:text-red-700" onclick={handleCancel} disabled={processing}>
                                    <XCircle size={16} /> Cancel Order
                                </Button>
                             {/if}

                             <div class="grid grid-cols-2 gap-2 mt-2">
                                <Button variant="outline" class="w-full gap-2" onclick={() => alert('Feature coming soon: Print PDF')}>
                                    <Printer size={16} /> Print
                                </Button>
                                <Button variant="outline" class="w-full gap-2" onclick={() => window.open(generateWhatsAppLink(order), '_blank')}>
                                    <Share2 size={16} /> Share
                                </Button>
                             </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    {/if}
</div>

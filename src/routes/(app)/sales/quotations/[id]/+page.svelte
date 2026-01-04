<script lang="ts">
    import { page } from '$app/stores';
    import { salesService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardHeader, CardTitle, CardContent } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, ArrowLeft, Printer, Share2, Send, CheckCircle, XCircle } from 'lucide-svelte';
    import { printReceipt, generateWhatsAppLink } from '$lib/utils/receipt';
    import { toast } from 'svelte-sonner';
    import { formatDate, formatCurrency } from '$lib/utils';
    import { goto } from '$app/navigation';

    const id = $page.params.id;
    let quotation: any = $state(null);
    let loading = $state(true);
    let processing = $state(false);

    onMount(loadData);

    async function loadData() {
        loading = true;
        try {
            const res = await salesService.getQuotation(id);
            quotation = res.data;
        } catch (err: any) {
            console.error(err);
            toast.error('Failed to load quotation details');
        } finally {
            loading = false;
        }
    }

    async function handleSend() {
        if (!confirm('Send this quotation to customer? Status will change to SENT.')) return;
        processing = true;
        try {
            await salesService.sendQuotation(id);
            toast.success('Quotation sent successfully');
            await loadData();
        } catch (e: any) {
            toast.error(e.message || 'Failed to send');
        } finally {
            processing = false;
        }
    }

    async function handleAccept() {
        if (!confirm('Accept this quotation? This will create a Sales Order.')) return;
        processing = true;
        try {
            await salesService.acceptQuotation(id);
            toast.success('Quotation accepted! Order created.');
            await loadData();
        } catch (e: any) {
            toast.error(e.message || 'Failed to accept');
        } finally {
            processing = false;
        }
    }

    async function handleReject() {
        if (!confirm('Reject this quotation?')) return;
        processing = true;
        try {
            await salesService.rejectQuotation(id);
            toast.success('Quotation rejected.');
            await loadData();
        } catch (e: any) {
            toast.error(e.message || 'Failed to reject');
        } finally {
            processing = false;
        }
    }

    function getStatusVariant(status: string) {
        if (!status) return 'outline';
        const s = status.toUpperCase();
        switch (s) {
            case 'ACCEPTED': return 'success';
            case 'SENT': return 'secondary';
            case 'DRAFT': return 'outline';
            case 'REJECTED': return 'destructive';
            case 'EXPIRED': return 'destructive';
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
            <h2 class="text-3xl font-bold tracking-tight">Quotation Detail</h2>
            <p class="text-muted-foreground">{quotation?.quotation_no || 'Loading...'}</p>
        </div>
    </div>

    {#if loading}
        <div class="flex justify-center py-12">
            <Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    {:else if quotation}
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
                            {#each quotation.lines || [] as line}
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
                            <Badge variant={getStatusVariant(quotation.status)}>{quotation.status}</Badge>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Date</span>
                            <span>{formatDate(quotation.quotation_date)}</span>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Valid Until</span>
                            <span>{formatDate(quotation.valid_until)}</span>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Customer</span>
                            <span>{quotation.customer_name || 'Generic'}</span>
                        </div>
                        <div class="border-t pt-4 flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>{formatCurrency(quotation.total)}</span>
                        </div>

                        <!-- Actions -->
                        <div class="pt-4 flex flex-col gap-2">
                             {#if quotation.status === 'DRAFT'}
                                <Button class="w-full gap-2" onclick={handleSend} disabled={processing}>
                                    <Send size={16} /> Send Quotation
                                </Button>
                             {/if}

                             {#if quotation.status === 'SENT'}
                                <Button class="w-full gap-2 bg-green-600 hover:bg-green-700" onclick={handleAccept} disabled={processing}>
                                    <CheckCircle size={16} /> Accept & Create Order
                                </Button>
                                <Button variant="outline" class="w-full gap-2 text-red-600 hover:text-red-700" onclick={handleReject} disabled={processing}>
                                    <XCircle size={16} /> Reject
                                </Button>
                             {/if}

                             <div class="grid grid-cols-2 gap-2 mt-2">
                                <Button variant="outline" class="w-full gap-2" onclick={() => alert('Feature coming soon: Print PDF')}>
                                    <Printer size={16} /> Print
                                </Button>
                                <Button variant="outline" class="w-full gap-2" onclick={() => window.open(generateWhatsAppLink(quotation), '_blank')}>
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

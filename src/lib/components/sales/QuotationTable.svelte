<script lang="ts">
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Button } from '$lib/components/ui/button';
    import { Eye, Send, CheckCircle, Trash2, Loader2 } from 'lucide-svelte';
    import type { SalesQuotation } from '$lib/types';
    import { salesService } from '$lib/services/modules';
    import { toast } from 'svelte-sonner';

    interface Props {
        quotations: SalesQuotation[];
        loading?: boolean;
        onRefresh: () => void;
    }

    let { quotations, loading = false, onRefresh }: Props = $props();

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

    function getStatusColor(status: string) {
        switch (status) {
            case 'ACCEPTED': return 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100';
            case 'SENT': return 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100';
            case 'DRAFT': return 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-100';
            case 'REJECTED': return 'bg-red-100 text-red-700 border-red-200 hover:bg-red-100';
            case 'EXPIRED': return 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    }

    async function handleSend(id: string) {
        try {
            await salesService.sendQuotation(id);
            toast.success('Penawaran berhasil dikirim.');
            onRefresh();
        } catch (err: any) {
            toast.error('Gagal mengirim penawaran: ' + err.message);
        }
    }

    async function handleAccept(id: string) {
        try {
            await salesService.acceptQuotation(id);
            toast.success('Penawaran diterima! Sales Order telah dibuat.');
            onRefresh();
        } catch (err: any) {
            toast.error('Gagal menerima penawaran: ' + err.message);
        }
    }
</script>

<Table>
    <TableHeader>
        <TableRow>
            <TableHead>Quotation #</TableHead>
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
        {:else if quotations.length === 0}
            <TableRow>
                <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
                    Belum ada penawaran penjualan.
                </TableCell>
            </TableRow>
        {:else}
            {#each quotations as q}
                <TableRow>
                    <TableCell class="font-mono font-medium">{q.quotation_no}</TableCell>
                    <TableCell class="text-muted-foreground">{dateFormatter.format(new Date(q.quotation_date))}</TableCell>
                    <TableCell>{q.customer_name || 'Generic Customer'}</TableCell>
                    <TableCell class="text-right font-mono">{currencyFormatter.format(Number(q.total))}</TableCell>
                    <TableCell>
                        <Badge variant="outline" class={getStatusColor(q.status)}>
                            {q.status}
                        </Badge>
                    </TableCell>
                    <TableCell class="text-right">
                        <div class="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" class="h-8 w-8" href={`/sales/quotations/${q.id}`} title="View Details">
                                <Eye size={16} />
                            </Button>
                            {#if q.status === 'DRAFT'}
                                <Button variant="ghost" size="icon" class="h-8 w-8 text-blue-500" onclick={() => handleSend(q.id)} title="Send Quotation">
                                    <Send size={16} />
                                </Button>
                            {/if}
                            {#if q.status === 'SENT'}
                                <Button variant="ghost" size="icon" class="h-8 w-8 text-green-500" onclick={() => handleAccept(q.id)} title="Accept & Create Order">
                                    <CheckCircle size={16} />
                                </Button>
                            {/if}
                        </div>
                    </TableCell>
                </TableRow>
            {/each}
        {/if}
    </TableBody>
</Table>

<script lang="ts">
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Button } from '$lib/components/ui/button';
    import { Eye, CheckCircle, XCircle, Loader2 } from 'lucide-svelte';
    import type { SalesOrder } from '$lib/types';
    import { salesService } from '$lib/services/modules';
    import { toast } from 'svelte-sonner';

    interface Props {
        orders: SalesOrder[];
        loading?: boolean;
        onRefresh: () => void;
    }

    let { orders, loading = false, onRefresh }: Props = $props();

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

    function getStatusColor(status: string) {
        switch (status) {
            case 'CONFIRMED': return 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100';
            case 'COMPLETED': return 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100';
            case 'SHIPPED': return 'bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-100';
            case 'SENT': return 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100';
            case 'DRAFT': return 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-100';
            case 'CANCELLED': return 'bg-red-100 text-red-700 border-red-200 hover:bg-red-100';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    }

    async function handleConfirm(id: string) {
        try {
            await salesService.confirmOrder(id);
            toast.success('Sales Order berhasil dikonfirmasi.');
            onRefresh();
        } catch (err: any) {
            toast.error('Gagal mengonfirmasi order: ' + err.message);
        }
    }

    async function handleCancel(id: string) {
        try {
            await salesService.cancelOrder(id);
            toast.success('Sales Order berhasil dibatalkan.');
            onRefresh();
        } catch (err: any) {
            toast.error('Gagal membatalkan order: ' + err.message);
        }
    }
</script>

<Table>
    <TableHeader>
        <TableRow>
            <TableHead>Order #</TableHead>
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
        {:else if orders.length === 0}
            <TableRow>
                <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
                    Belum ada sales order.
                </TableCell>
            </TableRow>
        {:else}
            {#each orders as o}
                <TableRow>
                    <TableCell class="font-mono font-medium">{o.order_no}</TableCell>
                    <TableCell class="text-muted-foreground">{dateFormatter.format(new Date(o.order_date))}</TableCell>
                    <TableCell>{o.customer_name || 'Generic Customer'}</TableCell>
                    <TableCell class="text-right font-mono">{currencyFormatter.format(Number(o.total))}</TableCell>
                    <TableCell>
                        <Badge variant="outline" class={getStatusColor(o.status)}>
                            {o.status}
                        </Badge>
                    </TableCell>
                    <TableCell class="text-right">
                        <div class="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" class="h-8 w-8" href={`/sales/orders/${o.id}`} title="View Details">
                                <Eye size={16} />
                            </Button>
                            {#if o.status === 'DRAFT'}
                                <Button variant="ghost" size="icon" class="h-8 w-8 text-green-500" onclick={() => handleConfirm(o.id)} title="Confirm Order">
                                    <CheckCircle size={16} />
                                </Button>
                                <Button variant="ghost" size="icon" class="h-8 w-8 text-destructive" onclick={() => handleCancel(o.id)} title="Cancel Order">
                                    <XCircle size={16} />
                                </Button>
                            {/if}
                        </div>
                    </TableCell>
                </TableRow>
            {/each}
        {/if}
    </TableBody>
</Table>

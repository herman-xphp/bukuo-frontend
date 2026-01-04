<script lang="ts">
    import { page } from '$app/stores';
    import { purchasingService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardHeader, CardTitle, CardContent } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, ArrowLeft } from 'lucide-svelte';
    import { toast } from 'svelte-sonner';

    const id = $page.params.id;
    let order: any = $state(null);
    let loading = $state(true);

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

    onMount(async () => {
        try {
            const res = await purchasingService.getOrder(id);
            order = res.data;
        } catch (err: any) {
            console.error(err);
            toast.error('Failed to load order details');
        } finally {
            loading = false;
        }
    });

    function getStatusVariant(status: string) {
        switch (status) {
            case 'COMPLETED': return 'default';
            case 'CONFIRMED': return 'secondary';
            case 'DRAFT': return 'outline';
            case 'CANCELLED': return 'destructive';
            default: return 'outline';
        }
    }
</script>

<div class="space-y-6">
    <div class="flex items-center gap-4">
        <Button variant="outline" size="icon" href="/purchasing/orders">
            <ArrowLeft size={16} />
        </Button>
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Purchase Order Detail</h2>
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
                                    <TableCell>{line.product?.name || 'Unknown'}</TableCell>
                                    <TableCell class="text-right">{line.quantity}</TableCell>
                                    <TableCell class="text-right">{currencyFormatter.format(line.unit_price)}</TableCell>
                                    <TableCell class="text-right font-medium">{currencyFormatter.format(line.total)}</TableCell>
                                </TableRow>
                            {/each}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <div class="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Information</CardTitle>
                    </CardHeader>
                    <CardContent class="space-y-4">
                        <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Status</span>
                            <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Date</span>
                            <span>{dateFormatter.format(new Date(order.order_date))}</span>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-muted-foreground">Supplier</span>
                            <span>{order.supplier?.name || '-'}</span>
                        </div>
                        <div class="border-t pt-4 flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>{currencyFormatter.format(Number(order.total_amount) || 0)}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    {/if}
</div>

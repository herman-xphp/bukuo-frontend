<script lang="ts">
    import { purchasingService, type PurchaseOrder } from '$lib/services/purchasing';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, Plus, ArrowUpRight, Search, Eye } from 'lucide-svelte';
    import { Input } from '$lib/components/ui/input';

    let orders: PurchaseOrder[] = $state([]);
    let loading = $state(true);
    let searchQuery = $state('');

    onMount(async () => {
         await loadOrders();
    });

    async function loadOrders() {
        loading = true;
        try {
            const res = await purchasingService.listOrders();
            if (res.data && Array.isArray(res.data)) {
                 orders = res.data;
            } else if (res.data && (res.data as any).items) {
                 orders = (res.data as any).items;
            } else {
                 orders = [];
            }
        } catch (err) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

    const filteredOrders = $derived(orders.filter(o => 
        o.order_no.toLowerCase().includes(searchQuery.toLowerCase()) || 
        o.supplier_name?.toLowerCase().includes(searchQuery.toLowerCase())
    ));

    function getStatusVariant(status: string) {
        switch (status) {
            case 'APPROVED': return 'default';
            case 'DRAFT': return 'outline';
            case 'REJECTED': return 'destructive';
            case 'COMPLETED': return 'secondary';
            default: return 'outline';
        }
    }
</script>

<div class="space-y-6">
    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Purchase Orders</h2>
            <p class="text-muted-foreground">Manage orders to suppliers</p>
        </div>
        <Button href="/purchasing/orders/create" class="gap-2">
            <Plus size={16} /> New Order
        </Button>
    </div>

    <div class="relative max-w-sm">
         <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
         <Input type="search" placeholder="Search orders..." class="pl-8" bind:value={searchQuery} />
    </div>

    <Card>
        <CardContent class="p-0">
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Order #</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Total</TableHead>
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
                    {:else if filteredOrders.length === 0}
                         <TableRow>
                            <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
                                No orders found.
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each filteredOrders as order}
                            <TableRow>
                                <TableCell class="font-mono font-medium">{order.order_no}</TableCell>
                                <TableCell>{dateFormatter.format(new Date(order.order_date))}</TableCell>
                                <TableCell>{order.supplier_name || 'Unknown'}</TableCell>
                                <TableCell>{currencyFormatter.format(order.total)}</TableCell>
                                <TableCell>
                                    <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                                </TableCell>
                                <TableCell class="text-right">
                                    <Button variant="ghost" size="icon" href={`/purchasing/orders/${order.id}`}>
                                        <Eye size={16} />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        {/each}
                    {/if}
                </TableBody>
            </Table>
        </CardContent>
    </Card>
</div>


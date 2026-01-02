<script lang="ts">
    import { productsService, salesService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Input } from '$lib/components/ui/input';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { cart, cartTotals } from '$lib/stores/pos';
    import { Search, ShoppingCart, Minus, Plus, Trash2, Loader2, CreditCard, Banknote } from 'lucide-svelte';
    import { Badge } from '$lib/components/ui/badge';
    import { slide } from 'svelte/transition';
    import type { Product } from '$lib/types';
    import { Separator } from '$lib/components/ui/separator';

    let products: Product[] = $state([]);
    let loading = $state(true);
    let searchQuery = $state('');
    let processing = $state(false);
    let showCheckout = $state(false);
    let paymentMethod = $state('CASH'); // CASH, QRIS
    let cashGiven = $state('');

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });

    onMount(loadProducts);

    async function loadProducts() {
        loading = true;
        try {
            const res = await productsService.list();
            products = res.data || [];
        } catch (err: any) {
            console.error(err);
        } finally {
            loading = false;
        }
    }

    async function handleCheckout() {
        if ($cart.length === 0) return;
        processing = true;
        
        try {
            // 1. Create Invoice
            const invoiceData = {
                 date: new Date().toISOString(),
                 due_date: new Date().toISOString(),
                 customer_id: 'CUST-WALK-IN', // Needed: Should handle "Walk-in Customer" or select one
                 items: $cart.map(item => ({
                     product_id: item.product.id,
                     quantity: item.quantity,
                     unit_price: item.product.price,
                     discount: 0
                 })),
                 payment_method: paymentMethod,
                 amount_paid: paymentMethod === 'CASH' ? parseFloat(cashGiven) : $cartTotals.total
            };

             // Note: We need a backend endpoint that handles "Quick Sale" which creates Invoice + Stock Out + Payment
             // For now, we simulate by just creating the Invoice (assuming backend handles stock deduction on Paid invoice)
             // We might need to select a generic customer ID.
             
             // Placeholder: Create Invoice
             // await salesService.createInvoice(invoiceData);

             alert('Transaction Success! (Simulation)');
             cart.clear();
             showCheckout = false;
             cashGiven = '';
             
        } catch (err: any) {
            alert(err.message || 'Checkout Failed');
        } finally {
            processing = false;
        }
    }

    const filteredProducts = $derived(products.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.sku.toLowerCase().includes(searchQuery.toLowerCase())
    ));

    const changeDue = $derived(
        paymentMethod === 'CASH' && cashGiven 
        ? Math.max(0, parseFloat(cashGiven) - $cartTotals.total) 
        : 0
    );
</script>

<div class="flex flex-col md:flex-row h-[calc(100vh-4rem)] -m-8 gap-0">
    <!-- Left: Product Grid -->
    <div class="flex-1 flex flex-col border-r bg-muted/10 p-4 gap-4 overflow-hidden order-2 md:order-1">
        <div class="flex items-center gap-4 bg-background p-4 rounded-xl border shadow-sm">
            <Search class="text-muted-foreground w-6 h-6" />
            <Input 
                class="flex-1 text-lg h-12" 
                placeholder="Search products..." 
                bind:value={searchQuery} 
            />
        </div>

        <div class="flex-1 overflow-auto grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 content-start pb-20 md:pb-0">
            {#if loading}
                 <div class="col-span-full flex justify-center py-12">
                    <Loader2 class="animate-spin h-8 w-8 text-muted-foreground" />
                 </div>
            {:else if filteredProducts.length === 0}
                 <div class="col-span-full text-center text-muted-foreground py-12">
                    No products found.
                 </div>
            {:else}
                {#each filteredProducts as product}
                    <button 
                        class="flex flex-col text-left bg-card hover:bg-accent/50 active:scale-95 active:bg-accent transition-all duration-100 rounded-xl border shadow-sm overflow-hidden group touch-manipulation select-none"
                        onclick={() => cart.addToCart(product)}
                    >
                         <div class="aspect-[4/3] bg-muted flex items-center justify-center text-muted-foreground text-xs group-hover:bg-muted/80">
                            <!-- Placeholder for Image -->
                             <span class="font-mono text-lg font-semibold tracking-wider opacity-30">{product.sku}</span>
                         </div>
                         <div class="p-4 flex flex-col gap-1">
                            <h3 class="font-semibold line-clamp-2 text-sm md:text-base leading-tight min-h-[2.5rem]">{product.name}</h3>
                            <p class="text-primary font-bold text-base md:text-lg">{currencyFormatter.format(product.price)}</p>
                         </div>
                    </button>
                {/each}
            {/if}
        </div>
    </div>

    <!-- Right: Cart -->
    <div class="w-full md:w-[380px] lg:w-[420px] flex flex-col bg-background shadow-xl z-20 order-1 md:order-2 border-b md:border-b-0 md:border-l h-[40vh] md:h-full">
        <div class="p-4 border-b flex items-center justify-between bg-card shrink-0">
            <div class="flex items-center gap-2">
                <div class="p-2 bg-primary/10 rounded-full text-primary">
                    <ShoppingCart size={20} />
                </div>
                <h2 class="font-bold text-lg">Current Order</h2>
            </div>
            <Badge variant="secondary" class="text-sm px-3 py-1">{$cartTotals.itemCount} Items</Badge>
        </div>

        <div class="flex-1 overflow-auto p-4 flex flex-col gap-3">
             {#if $cart.length === 0}
                <div class="flex-1 flex flex-col items-center justify-center text-muted-foreground text-center opacity-50 p-8">
                    <ShoppingCart size={64} class="mb-4 text-muted-foreground/30" />
                    <p class="text-lg font-medium">Cart is empty</p>
                    <p class="text-sm">Tap items to add to order</p>
                </div>
             {:else}
                {#each $cart as item}
                    <div class="flex gap-3 items-center p-3 rounded-xl border bg-card/50 shadow-sm" transition:slide={{ duration: 200 }}>
                         <div class="flex-1 min-w-0">
                            <h4 class="font-medium text-sm line-clamp-1 truncate pr-2">{item.product.name}</h4>
                            <p class="text-xs text-muted-foreground font-mono">{item.product.sku}</p>
                            <p class="text-primary font-bold text-sm mt-0.5">
                                {currencyFormatter.format(item.product.price * item.quantity)}
                            </p>
                         </div>
                         
                         <div class="flex items-center gap-1 bg-muted rounded-lg border p-1">
                            <button 
                                class="h-9 w-9 flex items-center justify-center hover:bg-background active:bg-background rounded-md transition-colors touch-manipulation"
                                onclick={() => cart.updateQuantity(item.product.id, item.quantity - 1)}
                            >
                                <Minus size={16} />
                            </button>
                            <span class="text-sm font-bold font-mono w-6 text-center select-none">{item.quantity}</span>
                             <button 
                                class="h-9 w-9 flex items-center justify-center hover:bg-background active:bg-background rounded-md transition-colors touch-manipulation"
                                onclick={() => cart.updateQuantity(item.product.id, item.quantity + 1)}
                            >
                                <Plus size={16} />
                            </button>
                         </div>
                    </div>
                {/each}
             {/if}
        </div>

        <div class="p-4 bg-muted/20 border-t space-y-4 shrink-0 pb-safe">
            <div class="space-y-2 text-sm">
                <div class="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{currencyFormatter.format($cartTotals.subtotal)}</span>
                </div>
                <div class="flex justify-between font-bold text-xl pt-2 border-t mt-2">
                    <span>Total</span>
                    <span class="text-primary">{currencyFormatter.format($cartTotals.total)}</span>
                </div>
            </div>

            <div class="grid grid-cols-[auto_1fr] gap-3">
                 <Button variant="outline" class="h-12 w-12 p-0 border-destructive/50 text-destructive hover:bg-destructive/10 rounded-xl" onclick={() => cart.clear()} disabled={$cart.length === 0}>
                    <Trash2 size={20} />
                </Button>
                 <Button class="h-12 text-lg font-bold rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all" size="lg" disabled={$cart.length === 0} onclick={() => showCheckout = true}>
                    <CreditCard size={20} class="mr-2" /> Checkout
                </Button>
            </div>
        </div>
    </div>
</div>


<!-- Checkout Modal -->
{#if showCheckout}
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" transition:slide>
         <Card class="w-full max-w-md shadow-2xl border-primary/20">
            <CardHeader class="border-b bg-muted/10 pb-4">
                <CardTitle class="flex items-center justify-between">
                    <span>Finalize Payment</span>
                    <span class="text-primary">{currencyFormatter.format($cartTotals.total)}</span>
                </CardTitle>
                <CardDescription>Select payment method to complete order.</CardDescription>
            </CardHeader>
            <CardContent class="pt-6 space-y-6">
                 <div class="grid grid-cols-2 gap-4">
                    <button 
                        class="flex flex-col items-center justify-center gap-2 p-4 border rounded-xl hover:bg-accent hover:border-primary transition-all {paymentMethod === 'CASH' ? 'border-primary bg-primary/5 ring-1 ring-primary' : ''}"
                        onclick={() => paymentMethod = 'CASH'}
                    >
                        <Banknote size={24} />
                        <span class="font-medium">Cash</span>
                    </button>
                    <button 
                        class="flex flex-col items-center justify-center gap-2 p-4 border rounded-xl hover:bg-accent hover:border-primary transition-all {paymentMethod === 'QRIS' ? 'border-primary bg-primary/5 ring-1 ring-primary' : ''}"
                        onclick={() => paymentMethod = 'QRIS'}
                    >
                        <CreditCard size={24} />
                        <span class="font-medium">QRIS / Card</span>
                    </button>
                 </div>

                 {#if paymentMethod === 'CASH'}
                    <div class="space-y-4 bg-muted/30 p-4 rounded-lg border">
                        <div class="space-y-2">
                             <label for="cash-input" class="text-xs uppercase font-bold text-muted-foreground">Cash Received</label>
                             <div class="relative">
                                <span class="absolute left-3 top-2.5 font-bold text-muted-foreground">Rp</span>
                                <Input id="cash-input" class="pl-10 text-lg font-mono" type="number" bind:value={cashGiven} placeholder="0" />


                             </div>
                        </div>
                        <div class="flex justify-between items-center pt-2">
                             <span class="text-sm font-medium">Change Due</span>
                             <span class="text-xl font-bold {changeDue > 0 ? 'text-green-600' : 'text-muted-foreground'}">
                                {currencyFormatter.format(changeDue)}
                             </span>
                        </div>
                    </div>
                 {/if}

                 <div class="flex gap-3 pt-2">
                    <Button variant="outline" class="flex-1" onclick={() => showCheckout = false}>Cancel</Button>
                    <Button 
                        class="flex-[2] gap-2" 
                        size="lg" 
                        disabled={processing || (paymentMethod === 'CASH' && parseFloat(cashGiven || '0') < $cartTotals.total)}
                        onclick={handleCheckout}
                    >
                        {#if processing} <Loader2 class="animate-spin" /> {/if}
                        Complete Order
                    </Button>
                 </div>
            </CardContent>
         </Card>
    </div>
{/if}

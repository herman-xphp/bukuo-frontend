<script lang="ts">
    import { productsService, commonService, salesService, contactsService, inventoryService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Input } from '$lib/components/ui/input';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { cart, cartTotals } from '$lib/stores/pos';
    import { authState } from '$lib/stores/auth.svelte';
	import { lockStore } from '$lib/stores/lock';
	import { goto } from '$app/navigation';
    import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
    import { Search, ShoppingCart, Minus, Plus, Trash2, Loader2, CreditCard, Banknote, Tag, Lock, LogOut, MoreVertical, ChevronDown, LayoutDashboard } from 'lucide-svelte';
    import { Badge } from '$lib/components/ui/badge';
    import { slide } from 'svelte/transition';
    import type { Product, Category } from '$lib/types';
    import { Separator } from '$lib/components/ui/separator';
    import { cn } from '$lib/utils';
    import TransactionSuccessModal from './TransactionSuccessModal.svelte';
    import Numpad from './Numpad.svelte';
    import LockScreen from '$lib/components/LockScreen.svelte';
    import { Label } from '$lib/components/ui/label';
    import { toast } from 'svelte-sonner';

    let products: Product[] = $state([]);
    let stocks: any[] = $state([]); // Store inventory items
    let categories: Category[] = $state([]);
    let loading = $state(true);
    let searchQuery = $state('');
    let selectedCategory = $state<string | null>(null);
    let processing = $state(false);
    let showCheckout = $state(false);
    let showSuccessModal = $state(false);
    let lastTransaction: any = $state(null);
    let paymentMethod = $state('CASH'); // CASH, QRIS
    let cashGiven = $state('');

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

    function getInitials(name: string) {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    }

    function getProfilePictureUrl(url: string | undefined) {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        return `${API_URL}${url}`;
    }
    function getProductImageUrl(url: string | undefined) {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        return `${API_URL}${url}`;
    }



    onMount(loadData);

    async function loadData() {
        loading = true;
        try {
            const [productsRes, categoriesRes, contactsRes, stocksRes] = await Promise.all([
                productsService.list(),
                commonService.categories.list(),
                contactsService.list(),
                inventoryService.listStock()
            ]);
            
            // Handle Products
            if (productsRes && productsRes.data) {
                let items: any[] = [];
                if (Array.isArray(productsRes.data)) {
                    items = productsRes.data;
                } else if (Array.isArray((productsRes.data as any).items)) {
                    items = (productsRes.data as any).items;
                }
                products = items;
            } else {
                products = [];
            }

            // Handle Categories
            if (categoriesRes && categoriesRes.data) {
                if (Array.isArray(categoriesRes.data)) {
                    categories = categoriesRes.data;
                } else if (Array.isArray((categoriesRes.data as any).items)) {
                    categories = (categoriesRes.data as any).items;
                }
            } else {
                categories = [];
            }

            // Handle Stocks
            if (stocksRes && stocksRes.data) {
                const data: any = stocksRes.data;
                stocks = Array.isArray(data) ? data : (data?.items || []);
            }

            // Handle Customer (Find "Walk-in" or first customer)
            await ensureDefaultCustomer(contactsRes?.data);

        } catch (err: any) {
            console.error("Failed to load data:", err);
            products = [];
            categories = [];
        } finally {
            loading = false;
        }
    }

    let defaultCustomerId = $state('');

    async function ensureDefaultCustomer(existingContacts?: any) {
       if (defaultCustomerId) return; // Already set

        let candidates = existingContacts;
        if (!candidates) {
            // Fetch if not provided
            try {
               const res: any = await contactsService.list();
               candidates = res.data;
            } catch (e) {
                console.error("Failed to fetch contacts for ensure", e);
                candidates = [];
            }
        }
        
        const items = Array.isArray(candidates) ? candidates : (candidates as any)?.items || [];
        
        // 1. Try to find existing
        let walkIn = items.find((c: any) => c.code === 'WALK-IN' || c.name.toLowerCase().includes('walk-in'));
        
        // 2. If not found, create
        if (!walkIn) {
            console.log("Creating Walk-in Customer...");
            try {
                const createRes: any = await contactsService.create({
                    code: 'WALK-IN',
                    name: 'Walk-in Customer',
                    contact_type: 'CUSTOMER', // Backend expects snake_case
                    type: 'CUSTOMER' // Keep for frontend generic type if needed, though backend ignores extra fields usually
                } as any);
                
                if (createRes && createRes.data) {
                    walkIn = createRes.data;
                }
            } catch (e) {
                console.error("Failed to create walk-in customer", e);
            }
        }

        // 3. Set ID
        if (walkIn) {
            defaultCustomerId = walkIn.id;
        } else if (items.length > 0) {
            // Fallback to first available
            defaultCustomerId = items[0].id;
        }
    }

    async function handleCheckout() {
        if ($cart.items.length === 0) return;
        
        // JIT Recovery: Ensure customer exists before checkout
        if (!defaultCustomerId) {
            await ensureDefaultCustomer();
        }

        if (!defaultCustomerId) {
            toast.error("No customer found for transaction. Please create a customer first.");
            return;
        }
        
        processing = true;
        
        try {
            // 1. Create Invoice
            const invoiceData = {
                 invoice_no: 'INV-' + Date.now(),
                 invoice_date: new Date().toISOString().split('T')[0],
                 due_date: new Date().toISOString().split('T')[0],
                 customer_id: defaultCustomerId, 
                 lines: $cart.items.map(item => ({
                     product_id: item.product.id,
                     quantity: item.quantity.toString(),
                     unit_price: item.product.sales_price,
                     description: item.product.name,
                     // Distribute Global Taxes/Discounts to lines
                     tax_pct: $cart.taxPercentage.toString(),
                     discount_pct: $cart.discountPercentage.toString()
                 })),
                 notes: `POS Transaction | Cashier: ${authState.user?.name || 'Unknown'}`,
                 status: 'COMPLETED',
                 payment_amount: paymentMethod === 'CASH' ? cashGiven : $cartTotals.total.toString()
            };

             // API Call
             const res: any = await salesService.createInvoice(invoiceData as any);
             const createdInvoice = res.data || {};

             // Success handling
             const safeTotal = $cartTotals.total || 0;
             const safePaid = parseFloat(invoiceData.payment_amount.toString()) || 0;
             const safeChange = paymentMethod === 'CASH' ? Math.max(0, safePaid - safeTotal) : 0;

             lastTransaction = {
                 id: createdInvoice.id || 'INV-' + Date.now(),
                 invoice_no: createdInvoice.invoice_no || invoiceData.invoice_no,
                 total: safeTotal,
                 amount_paid: safePaid,
                 change: safeChange,
                 method: paymentMethod,
                 date: createdInvoice.created_at || new Date().toISOString(),
                 items: invoiceData.lines
             };

             showSuccessModal = true;
             
             showCheckout = false;
             cashGiven = '';
             
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || 'Checkout Failed');
        } finally {
            processing = false;
        }
    }

    const filteredProducts = $derived((Array.isArray(products) ? products : []).filter(p => {
        // Category filter
        if (selectedCategory && p?.category_id !== selectedCategory) return false;
        // Search filter
        const query = searchQuery.toLowerCase();
        return p?.name?.toLowerCase().includes(query) || p?.code?.toLowerCase().includes(query);
    }));

    const changeDue = $derived(
        paymentMethod === 'CASH' && cashGiven 
        ? Math.max(0, parseFloat(cashGiven) - $cartTotals.total) 
        : 0
    );

    function getAvailableStock(productId: string) {
        // Sum quantity across all warehouses for now. 
        // We could filter by specific warehouse if selected in settings.
        return stocks
            .filter(s => s.product_id === productId)
            .reduce((acc, curr) => acc + curr.quantity, 0);
    }

    function handleAddToCart(product: Product) {
        if (product.type === 'SERVICE') {
             cart.addToCart(product);
             return;
        }

        const available = getAvailableStock(product.id);
        const inCart = $cart.items.find(i => i.product.id === product.id)?.quantity || 0;
        
        if (inCart + 1 > available) {
            toast.warning(`Stok tidak cukup! Tersisa: ${available}`);
            return;
        }
        cart.addToCart(product);
    }

    function updateQuantity(item: any, newQty: number) {
        if (item.product.type !== 'SERVICE') {
            const max = getAvailableStock(item.product.id);
            if (newQty > max) {
                 toast.warning(`Mencapai batas stok! Max: ${max}`);
                 newQty = max;
            }
        }
        if (newQty < 0) newQty = 0;
        
        cart.updateQuantity(item.product.id, newQty);
    }


    $effect(() => {
        if (authState.user?.role !== 'CASHIER') return;
        
        const TIMEOUT_MS = 15 * 60 * 1000;
        const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'mousemove'];
        const handleActivity = () => lockStore.updateActivity();
        
        events.forEach(e => window.addEventListener(e, handleActivity));
        
        const interval = setInterval(() => {
             if (!authState.token || $lockStore.isLocked) return;
             if (Date.now() - $lockStore.lastActivity > TIMEOUT_MS) lockStore.setLocked(true);
        }, 30000);
        
        return () => {
             events.forEach(e => window.removeEventListener(e, handleActivity));
             clearInterval(interval);
        };
    });
</script>

{#if $lockStore.isLocked}
    <LockScreen />
{/if}

<div class="flex flex-col md:flex-row h-[calc(100vh-65px)] w-full overflow-hidden gap-0">
    <!-- Left: Product Grid -->
    <div class="flex-1 flex flex-col border-r bg-muted/10 p-4 gap-4 overflow-hidden order-2 md:order-1">
        <!-- Search and Grid (unchanged layout, just content) -->
        <div class="flex items-center gap-4 bg-background p-4 rounded-xl border shadow-sm">
            <Search class="text-muted-foreground w-6 h-6" />
            <Input 
                class="flex-1 text-lg h-12" 
                placeholder="Search products..." 
                bind:value={searchQuery} 
            />
        </div>

        <!-- Category Tabs -->
        {#if categories.length > 0}
            <div class="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                <button 
                    class={cn(
                        "shrink-0 px-4 py-2 rounded-full border text-sm font-medium transition-all",
                        selectedCategory === null 
                            ? "bg-primary text-primary-foreground border-primary shadow-sm" 
                            : "bg-card hover:bg-accent border-border"
                    )}
                    onclick={() => selectedCategory = null}
                >
                    <Tag size={14} class="inline mr-1.5 -mt-0.5" /> All
                </button>
                {#each categories as cat}
                    <button 
                        class={cn(
                            "shrink-0 px-4 py-2 rounded-full border text-sm font-medium transition-all",
                            selectedCategory === cat.id 
                                ? "bg-primary text-primary-foreground border-primary shadow-sm" 
                                : "bg-card hover:bg-accent border-border"
                        )}
                        onclick={() => selectedCategory = cat.id}
                    >
                        {cat.name}
                    </button>
                {/each}
            </div>
        {/if}
        
        <!-- Product Grid -->
        <div class="flex-1 overflow-auto grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4 content-start pb-20 md:pb-0">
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
                    {@const stock = getAvailableStock(product.id)}
                    {@const isService = product.type === 'SERVICE'}
                    {@const hasStock = isService || stock > 0}
                    
                    <button 
                        class="flex flex-col text-left bg-card hover:bg-accent/50 active:scale-95 active:bg-accent transition-all duration-100 rounded-xl border shadow-sm overflow-hidden group touch-manipulation select-none relative disabled:opacity-60 disabled:cursor-not-allowed h-full"
                        onclick={() => handleAddToCart(product)}
                        disabled={!hasStock}
                    >
                         <div class="aspect-square bg-white flex items-center justify-center text-muted-foreground text-xs group-hover:bg-muted/10 overflow-hidden relative p-2 lg:p-0">
                            {#if product.image_url}
                                <img 
                                    src={getProductImageUrl(product.image_url)} 
                                    alt={product.name}
                                    class="w-full h-full object-contain lg:object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                            {:else}
                                <span class="font-mono text-lg font-semibold tracking-wider opacity-30">{product.code}</span>
                            {/if}
                            
                            {#if !isService}
                                <div class="absolute top-2 right-2 px-1.5 py-0.5 rounded-full text-[10px] font-bold shadow-sm {stock > 0 ? 'bg-background/80 text-foreground' : 'bg-destructive text-destructive-foreground'}">
                                    {stock > 0 ? `${stock} left` : 'Out of Stock'}
                                </div>
                            {/if}
                         </div>
                         <div class="p-3 flex flex-col gap-1 flex-1 min-w-0 w-full">
                            <h3 class="font-semibold line-clamp-2 text-xs md:text-sm leading-tight min-h-[2.5em]">{product.name}</h3>
                            <p class="text-primary font-bold text-sm md:text-base truncate w-full">{currencyFormatter.format(parseFloat(product.sales_price))}</p>
                         </div>
                    </button>
                {/each}
            {/if}
        </div>
    </div>

    <!-- Right: Cart -->
    <div class="w-full md:w-[380px] lg:w-[420px] flex flex-col bg-background shadow-xl z-20 order-1 md:order-2 border-b md:border-b-0 md:border-l h-[40vh] md:h-full">
        <div class="p-4 border-b flex flex-col gap-4 bg-card shrink-0">


            <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                    <div class="p-2 bg-primary/10 rounded-full text-primary">
                        <ShoppingCart size={20} />
                    </div>
                    <h2 class="font-bold text-lg">Current Order</h2>
                </div>
                <Badge variant="secondary" class="text-sm px-3 py-1">{$cartTotals.itemCount} Items</Badge>
            </div>
        </div>

        <div class="flex-1 overflow-auto p-4 flex flex-col gap-3">
             {#if $cart.items.length === 0}
                <div class="flex-1 flex flex-col items-center justify-center text-muted-foreground text-center opacity-50 p-8">
                    <ShoppingCart size={64} class="mb-4 text-muted-foreground/30" />
                    <p class="text-lg font-medium">Cart is empty</p>
                    <p class="text-sm">Tap items to add to order</p>
                </div>
             {:else}
                {#each $cart.items as item}
                    <div class="flex gap-3 items-center p-3 rounded-xl border bg-card/50 shadow-sm" transition:slide={{ duration: 200 }}>
                         <div class="flex-1 min-w-0">
                            <h4 class="font-medium text-sm line-clamp-1 truncate pr-2">{item.product.name}</h4>
                            <p class="text-xs text-muted-foreground font-mono">{item.product.code}</p>
                            <p class="text-primary font-bold text-sm mt-0.5">
                                {currencyFormatter.format(parseFloat(item.product.sales_price) * item.quantity)}
                            </p>
                         </div>
                         
                         <div class="flex items-center gap-2">
                             <div class="flex items-center gap-1 bg-muted rounded-lg border p-1">
                                <button 
                                    class="h-9 w-9 flex items-center justify-center hover:bg-background active:bg-background rounded-md transition-colors touch-manipulation"
                                    onclick={() => updateQuantity(item, item.quantity - 1)}
                                >
                                    <Minus size={16} />
                                </button>
                                <input
                                    type="number"
                                    class="w-12 text-center bg-transparent border-none text-sm font-bold font-mono focus:ring-0 p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                    value={item.quantity}
                                    onchange={(e) => updateQuantity(item, parseInt(e.currentTarget.value) || 1)}
                                />
                                 <button 
                                    class="h-9 w-9 flex items-center justify-center hover:bg-background active:bg-background rounded-md transition-colors touch-manipulation disabled:opacity-30 disabled:cursor-not-allowed"
                                    onclick={() => updateQuantity(item, item.quantity + 1)}
                                    disabled={item.product.type !== 'SERVICE' && item.quantity >= getAvailableStock(item.product.id)}
                                >
                                    <Plus size={16} />
                                </button>
                             </div>
                             
                             <button
                                class="h-9 w-9 flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                                onclick={() => updateQuantity(item, 0)}
                                title="Remove Item"
                             >
                                <Trash2 size={18} />
                             </button>
                         </div>
                    </div>
                {/each}
             {/if}
        </div>

        <!-- Cart Summary & Calculations -->
        <div class="p-4 bg-muted/20 border-t space-y-4 shrink-0 pb-safe">
            <div class="space-y-4 text-sm">
                <div class="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{currencyFormatter.format($cartTotals.subtotal)}</span>
                </div>
                
                <!-- Discount & Tax Inputs -->
                <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-1">
                        <Label class="text-xs text-muted-foreground">Discount (%)</Label>
                        <Input 
                            type="number" 
                            min="0" 
                            max="100" 
                            class="h-9 bg-background" 
                            value={$cart.discountPercentage}
                            oninput={(e: Event & { currentTarget: HTMLInputElement }) => cart.setDiscountPercentage(parseFloat(e.currentTarget.value) || 0)}
                        />
                    </div>
                    <div class="space-y-1">
                        <Label class="text-xs text-muted-foreground">Tax (%)</Label>
                        <Input 
                            type="number" 
                            min="0" 
                            max="100" 
                            class="h-9 bg-background" 
                            value={$cart.taxPercentage}
                            oninput={(e: Event & { currentTarget: HTMLInputElement }) => cart.setTaxPercentage(parseFloat(e.currentTarget.value) || 0)}
                        />
                    </div>
                </div>

                {#if $cartTotals.discountAmount > 0}
                <div class="flex justify-between text-yellow-600 font-medium">
                    <span>Discount ({$cart.discountPercentage}%)</span>
                    <span>-{currencyFormatter.format($cartTotals.discountAmount)}</span>
                </div>
                {/if}
                
                {#if $cartTotals.taxAmount > 0}
                <div class="flex justify-between text-muted-foreground">
                    <span>Tax ({$cart.taxPercentage}%)</span>
                    <span>{currencyFormatter.format($cartTotals.taxAmount)}</span>
                </div>
                {/if}

                <div class="flex justify-between font-bold text-xl pt-2 border-t mt-2">
                    <span>Total</span>
                    <span class="text-primary">{currencyFormatter.format($cartTotals.total)}</span>
                </div>
            </div>

            <div class="grid grid-cols-[auto_1fr] gap-3">
                 <Button variant="outline" class="h-12 w-12 p-0 border-destructive/50 text-destructive hover:bg-destructive/10 rounded-xl" onclick={() => cart.clear()} disabled={$cart.items.length === 0}>
                    <Trash2 size={20} />
                </Button>
                 <Button class="h-12 text-lg font-bold rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all" size="lg" disabled={$cart.items.length === 0} onclick={() => showCheckout = true}>
                    <CreditCard size={20} class="mr-2" /> Checkout
                </Button>
            </div>
        </div>
    </div>
</div>

<!-- Checkout Modal -->
{#if showCheckout}
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4" transition:slide>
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
                                <Input id="cash-input" class="pl-10 text-3xl font-mono h-14 font-bold" type="text" value={new Intl.NumberFormat('id-ID').format(parseFloat(cashGiven || '0'))} readonly />
                             </div>
                        </div>
                        
                        <Numpad bind:value={cashGiven} />

                        <div class="flex justify-between items-center pt-2 border-t">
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

<TransactionSuccessModal 
    bind:open={showSuccessModal} 
    transaction={lastTransaction} 
    onClose={() => cart.clear()}
/>
```

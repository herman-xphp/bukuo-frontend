<script lang="ts">
    import { productsService, commonService, salesService, contactsService, inventoryService } from '$lib/services/modules';
    import { onMount, tick } from 'svelte';
    import { Input } from '$lib/components/ui/input';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { cart, cartTotals } from '$lib/stores/pos';
    import { authState } from '$lib/stores/auth.svelte';
    import { lockStore } from '$lib/stores/lock';
    import { goto } from '$app/navigation';
    import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
    import { Search, ShoppingCart, Minus, Plus, Trash2, Loader2, CreditCard, Banknote, Tag, Lock, LogOut, MoreVertical, ChevronDown, LayoutDashboard, Utensils, Box, Layers, TabletSmartphone } from 'lucide-svelte';
    import { Badge } from '$lib/components/ui/badge';
    import { slide, fly, scale } from 'svelte/transition';
    import type { Product, Category, Discount } from '$lib/types';
    import { Separator } from '$lib/components/ui/separator';
    import { cn } from '$lib/utils';
    import TransactionSuccessModal from './TransactionSuccessModal.svelte';
    import Numpad from './Numpad.svelte';
    import LockScreen from '$lib/components/LockScreen.svelte';
    import { Label } from '$lib/components/ui/label';
    import { toast } from 'svelte-sonner';

    let products: Product[] = $state([]);
    let stocks: any[] = $state([]); 
    let categories: Category[] = $state([]);
    let taxes: any[] = $state([]);
    let discounts: Discount[] = $state([]);
    let loading = $state(true);
    let searchQuery = $state('');
    let selectedCategory = $state<string | null>(null);
    let processing = $state(false);
    let showCheckout = $state(false);
    let showSuccessModal = $state(false);
    let lastTransaction: any = $state(null);
    let paymentMethod = $state('CASH'); 
    let cashGiven = $state('');

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 });
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

    function getProductImageUrl(url: string | undefined) {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        return `${API_URL}${url}`;
    }

    onMount(loadData);

    async function loadData() {
        loading = true;
        try {
            const [productsRes, categoriesRes, contactsRes, stocksRes, taxesRes, discountsRes] = await Promise.all([
                productsService.list(),
                commonService.categories.list(),
                contactsService.list(),
                inventoryService.listStock(),
                commonService.taxes.list(),
                commonService.discounts.list()
            ]);
            
            if (productsRes && productsRes.data) {
                let items: any[] = [];
                if (Array.isArray(productsRes.data)) {
                    items = productsRes.data;
                } else if (Array.isArray((productsRes.data as any).items)) {
                    items = (productsRes.data as any).items;
                }
                products = items;
            }

            if (categoriesRes && categoriesRes.data) {
                const data: any = categoriesRes.data;
                categories = Array.isArray(data) ? data : (data?.items || []);
            }

            if (stocksRes && stocksRes.data) {
                const data: any = stocksRes.data;
                stocks = Array.isArray(data) ? data : (data?.items || []);
            }

            if (taxesRes && taxesRes.data) {
                const data: any = taxesRes.data;
                taxes = Array.isArray(data) ? data : (data?.items || []);
                // Auto-select first tax if available and cart has no tax set yet
                if (taxes.length > 0 && $cart.taxPercentage === 0) {
                     cart.setTaxPercentage(taxes[0].rate);
                }
            }

            if (discountsRes && discountsRes.data) {
                discounts = discountsRes.data;
            }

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
        if (defaultCustomerId) return;
        let candidates = existingContacts;
        if (!candidates) {
            try {
               const res: any = await contactsService.list();
               candidates = res.data;
            } catch (e) { candidates = []; }
        }
        const items = Array.isArray(candidates) ? candidates : (candidates as any)?.items || [];
        let walkIn = items.find((c: any) => c.code === 'WALK-IN' || c.name.toLowerCase().includes('walk-in'));
        
        if (!walkIn) {
            try {
                const createRes: any = await contactsService.create({
                    code: 'WALK-IN',
                    name: 'Walk-in Customer',
                    contact_type: 'CUSTOMER', type: 'CUSTOMER'
                } as any);
                if (createRes && createRes.data) walkIn = createRes.data;
            } catch (e) {}
        }
        if (walkIn) defaultCustomerId = walkIn.id;
        else if (items.length > 0) defaultCustomerId = items[0].id;
    }

    async function handleCheckout() {
        if ($cart.items.length === 0) return;
        if (!defaultCustomerId) await ensureDefaultCustomer();
        if (!defaultCustomerId) {
            toast.error("No customer found. Please create one.");
            return;
        }
        
        processing = true;
        
        try {
            const invoiceData = {
                 invoice_no: 'INV-' + Date.now(),
                 invoice_date: new Date().toISOString().split('T')[0],
                 due_date: new Date().toISOString().split('T')[0],
                 customer_id: defaultCustomerId, 
                 lines: $cart.items.map(item => ({
                     product_id: item.product.id,
                     quantity: Number(item.quantity),
                     unit_price: Number(item.product.sales_price),
                     description: item.product.name,
                     tax_pct: Number($cart.taxPercentage),
                     discount_pct: $cart.discount.type === 'PERCENTAGE' 
                        ? Number($cart.discount.value) 
                        : Number(($cart.discount.value / $cartTotals.subtotal * 100).toFixed(4)) // Calculate effective % for fixed discount
                 })),
                 notes: `POS Transaction | Cashier: ${authState.user?.name || 'Unknown'}`,
                 status: 'COMPLETED',
                 payment_amount: paymentMethod === 'CASH' ? (parseFloat(cashGiven) || 0) : Number($cartTotals.total)
            };

             const res: any = await salesService.createInvoice(invoiceData as any);
             const createdInvoice = res.data || {};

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
        if (selectedCategory && p?.category_id !== selectedCategory) return false;
        const query = searchQuery.toLowerCase();
        return p?.name?.toLowerCase().includes(query) || p?.code?.toLowerCase().includes(query);
    }));

    const changeDue = $derived(
        paymentMethod === 'CASH' && cashGiven 
        ? Math.max(0, parseFloat(cashGiven) - $cartTotals.total) 
        : 0
    );

    function getAvailableStock(productId: string) {
        return stocks
            .filter(s => s.product_id === productId)
            .reduce((acc, curr) => acc + Number(curr.quantity), 0);
    }

    function handleAddToCart(product: Product) {
        if (product.type === 'SERVICE') {
             cart.addToCart(product);
             return;
        }
        const available = getAvailableStock(product.id);
        const inCart = $cart.items.find(i => i.product.id === product.id)?.quantity || 0;
        
        if (inCart + 1 > available) {
            toast.warning(`Limited Stock! Only ${available} available.`);
            return;
        }
        cart.addToCart(product);
    }

    function updateQuantity(item: any, newQty: number) {
        if (item.product.type !== 'SERVICE') {
            const max = getAvailableStock(item.product.id);
            if (newQty > max) {
                 toast.warning(`Stock Limit Reached (Max: ${max})`);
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

<svelte:head>
    <!-- Prevent zoom on mobile inputs -->
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
</svelte:head>

{#if $lockStore.isLocked}
    <LockScreen />
{/if}

<!-- Added select-none to prevent text selection while tapping fast -->
<div class="flex flex-col md:flex-row h-full w-full overflow-hidden bg-slate-50 relative font-sans select-none touch-manipulation">
    
    <!-- Left: Product Section -->
    <div class="flex-1 flex flex-col relative overflow-hidden order-2 md:order-1">
        <!-- Modern Header / Filter Bar -->
        <div class="px-3 md:px-6 py-3 md:py-4 flex flex-col md:flex-row items-stretch md:items-center gap-3 shrink-0 bg-white/50 backdrop-blur-sm z-10 sticky top-0">
             <div class="relative flex-1 group">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors h-5 w-5" />
                <Input 
                    class="pl-10 h-11 bg-white border-slate-200 focus:border-primary/50 focus:ring-4 focus:ring-primary/10 rounded-xl text-base shadow-sm transition-all" 
                    placeholder="Search items..." 
                    bind:value={searchQuery} 
                />
             </div>
             
             <!-- Categories Carousel -->
             <div class="flex gap-2 overflow-x-auto scrollbar-hide shrink-0 items-center mask-image-linear-to-r max-w-full md:max-w-2xl py-1">
                <button 
                    class={cn(
                        "flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all whitespace-nowrap active:scale-95 touch-pan-x",
                        selectedCategory === null 
                            ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20" 
                            : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
                    )}
                    onclick={() => selectedCategory = null}
                >
                    <Layers size={16} /> All
                </button>
                {#each categories as cat}
                    <button 
                        class={cn(
                            "px-4 py-2.5 rounded-xl font-medium text-sm transition-all whitespace-nowrap active:scale-95 border touch-pan-x",
                            selectedCategory === cat.id 
                                ? "bg-slate-900 text-white border-slate-900 shadow-md" 
                                : "bg-white text-slate-600 hover:bg-slate-100 border-slate-200"
                        )}
                        onclick={() => selectedCategory = cat.id}
                    >
                        {cat.name}
                    </button>
                {/each}
             </div>
        </div>

        <!-- Product Grid -->
        <div class="flex-1 overflow-y-auto p-3 md:p-6 pt-0 pb-32 overscroll-contain">
            {#if loading}
                 <div class="h-full flex flex-col items-center justify-center gap-4 text-slate-400">
                    <Loader2 class="animate-spin h-10 w-10 text-primary" />
                    <p class="font-medium">Loading catalog...</p>
                 </div>
            {:else if filteredProducts.length === 0}
                 <div class="h-full flex flex-col items-center justify-center gap-4 text-slate-400">
                    <Box size={48} strokeWidth={1.5} />
                    <p class="text-lg font-medium">No products found</p>
                    <Button variant="outline" onclick={() => {searchQuery = ''; selectedCategory = null;}}>Clear Filters</Button>
                 </div>
            {:else}
                <div class="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 md:gap-4 auto-rows-fr">
                    {#each filteredProducts as product (product.id)}
                        {@const stock = getAvailableStock(product.id)}
                        {@const isService = product.type === 'SERVICE'}
                        {@const hasStock = isService || stock > 0}
                        
                        <button 
                            in:scale={{duration: 250, start: 0.95}}
                            class="group relative flex flex-col bg-white rounded-2xl border border-slate-100 shadow-sm md:hover:shadow-xl md:hover:-translate-y-1 active:scale-[0.98] transition-all duration-300 overflow-hidden text-left h-full disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer touch-manipulation"
                            onclick={() => handleAddToCart(product)}
                            disabled={!hasStock}
                        >
                             <!-- Image Area -->
                             <div class="aspect-[4/3] w-full bg-slate-50 flex items-center justify-center relative p-4 overflow-hidden">
                                {#if product.image_url}
                                    <img 
                                        src={getProductImageUrl(product.image_url)} 
                                        alt={product.name}
                                        class="w-full h-full object-contain mix-blend-multiply md:group-hover:scale-110 transition-transform duration-500"
                                    />
                                {:else}
                                    <Utensils class="text-slate-200 h-10 w-10 md:h-12 md:w-12" />
                                {/if}
                                
                                <!-- Price Tag Floating -->
                                <div class="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] md:text-xs font-bold font-mono text-slate-900 shadow-sm border border-slate-100">
                                    {product.code}
                                </div>

                                <!-- Stock Badge (Top Right) -->
                                {#if !isService}
                                    <div class={cn("absolute top-2 right-2 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide shadow-sm backdrop-blur-md border", 
                                        stock > 5 ? "bg-emerald-100/90 text-emerald-700 border-emerald-200" : 
                                        stock > 0 ? "bg-amber-100/90 text-amber-700 border-amber-200" : 
                                        "bg-red-100/90 text-red-700 border-red-200"
                                    )}>
                                        {stock > 0 ? `${stock} Left` : 'Sold Out'}
                                    </div>
                                {/if}
                             </div>

                             <!-- Content -->
                             <div class="p-3 md:p-4 flex flex-col gap-1 flex-1 w-full relative">
                                <h3 class="font-semibold text-slate-800 text-sm leading-snug line-clamp-2 min-h-[2.5em] md:group-hover:text-primary transition-colors">{product.name}</h3>
                                
                                <div class="mt-auto flex items-end justify-between pt-2">
                                     <span class="text-base md:text-lg font-bold text-primary">{currencyFormatter.format(parseFloat(product.sales_price))}</span>
                                     <!-- Stock badge moved to image area -->
                                </div>
                             </div>
                        </button>
                    {/each}
                </div>
            {/if}
        </div>
    </div>

    <!-- Right: Smart Cart Sidebar -->
    <!-- Optimised for Tablet: w-full on mobile (hidden/modal), w-[350px] on tablet portrait, w-[420px] on landscape -->
    <div class="hidden md:flex flex-col bg-white border-l border-slate-200 shadow-2xl z-20 relative w-[340px] lg:w-[420px] order-1 md:order-2 h-full">
        <!-- Floating Header -->
        <div class="p-4 md:p-5 bg-white border-b border-slate-100 flex items-center justify-between shrink-0 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] z-10">
            <div class="flex items-center gap-3">
                <div class="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <ShoppingCart size={20} class="absolute" />
                </div>
                <div>
                    <h2 class="font-bold text-slate-900 text-sm md:text-base">Current Order</h2>
                    <p class="text-xs text-muted-foreground">Order #POS-{Date.now().toString().slice(-4)}</p>
                </div>
            </div>
            {#if $cartTotals.itemCount > 0}
                <button class="text-xs text-red-500 hover:text-red-700 font-medium px-2 py-1 hover:bg-red-50 rounded-lg transition-colors p-2 md:p-1 touch-manipulation" onclick={() => cart.clear()}>
                    Clear All
                </button>
            {/if}
        </div>

        <!-- Items List -->
        <div class="flex-1 overflow-y-auto p-3 md:p-4 content-start space-y-3 bg-slate-50/50 overscroll-contain">
             {#if $cart.items.length === 0}
                <div class="h-full flex flex-col items-center justify-center text-center p-8 opacity-60">
                    <div class="h-24 w-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                        <TabletSmartphone size={40} class="text-slate-300" />
                    </div>
                    <p class="text-slate-500 font-medium">Ready for Orders</p>
                    <p class="text-sm text-slate-400 mt-1 max-w-[200px]">Select items from the menu to build your order.</p>
                </div>
             {:else}
                {#each $cart.items as item (item.product.id)}
                    <div 
                        transition:fly={{x: 20, duration: 300}}
                        class="flex gap-3 p-3 bg-white rounded-xl border border-slate-100 shadow-sm group hover:border-primary/20 hover:shadow-md transition-all relative overflow-hidden"
                    >
                         <!-- Image Thumbnail -->
                         <div class="h-14 w-14 bg-slate-50 rounded-lg shrink-0 overflow-hidden flex items-center justify-center border border-slate-100">
                             {#if item.product.image_url}
                                <img src={getProductImageUrl(item.product.image_url)} class="w-full h-full object-cover" alt="" />
                             {:else}
                                <Tag size={16} class="text-slate-300" />
                             {/if}
                         </div>

                         <!-- Details -->
                         <div class="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                              <div>
                                  <h4 class="font-semibold text-slate-800 text-sm truncate">{item.product.name}</h4>
                                  <p class="text-primary font-bold text-sm mt-0.5">{currencyFormatter.format(parseInt(item.product.sales_price))}</p>
                              </div>
                              
                              <!-- Controls -->
                              <div class="flex items-center justify-between mt-2">
                                  <div class="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5">
                                      <button class="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm text-slate-600 active:text-primary active:scale-90 transition-all touch-manipulation" onclick={() => updateQuantity(item, item.quantity - 1)}>
                                          <Minus size={16} strokeWidth={2.5} />
                                      </button>
                                      <input 
                                        type="number" 
                                        class="w-10 text-center bg-transparent border-none text-sm font-bold p-0 focus:ring-0" 
                                        value={item.quantity} 
                                        readonly 
                                      />
                                      <button class="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm text-slate-600 active:text-primary active:scale-90 transition-all disabled:opacity-50 touch-manipulation" 
                                        onclick={() => updateQuantity(item, item.quantity + 1)}
                                        disabled={item.product.type !== 'SERVICE' && item.quantity >= getAvailableStock(item.product.id)}>
                                          <Plus size={16} strokeWidth={2.5} />
                                      </button>
                                  </div>
                                  <div class="font-bold text-slate-800 text-sm ml-2">
                                      {currencyFormatter.format(parseFloat(item.product.sales_price) * item.quantity)}
                                  </div>
                              </div>
                         </div>
                    </div>
                {/each}
             {/if}
        </div>

        <!-- Summary & Actions -->
        <div class="bg-white border-t border-slate-100 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.05)] p-4 md:p-5 pb-safe z-30">
            <div class="space-y-3 mb-5">
                <div class="flex justify-between text-slate-500 text-sm">
                    <span>Subtotal</span>
                    <span>{currencyFormatter.format($cartTotals.subtotal)}</span>
                </div>
                
                <div class="grid grid-cols-2 gap-3">
                     <div class="bg-slate-50 p-2 rounded-lg flex items-center gap-2 border border-slate-100 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10 transition-all">
                        <span class="text-xs font-bold text-slate-400 px-1">Disc</span>
                        <select class="w-full bg-transparent border-none text-right font-bold text-sm p-0 focus:ring-0 text-slate-700"
                            value={$cart.discount?.id || ""} 
                            onchange={(e) => {
                                const id = e.currentTarget.value;
                                if (!id) {
                                    cart.setDiscount(null, 'PERCENTAGE', 0);
                                } else {
                                    const d = discounts.find(x => x.id === id);
                                    if(d) cart.setDiscount(d.id, d.type, d.value);
                                }
                            }}
                        >
                            <option value="">No Discount</option>
                            {#each discounts as d}
                                <option value={d.id}>{d.name} ({d.type === 'PERCENTAGE' ? d.value + '%' : currencyFormatter.format(d.value)})</option>
                            {/each}
                        </select>
                     </div>
                     <div class="bg-slate-50 p-2 rounded-lg flex items-center gap-2 border border-slate-100 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10 transition-all">
                        <span class="text-xs font-bold text-slate-400 px-1">Tax</span>
                        <select class="w-full bg-transparent border-none text-right font-bold text-sm p-0 focus:ring-0 text-slate-700"
                            value={$cart.taxPercentage} 
                            onchange={(e) => cart.setTaxPercentage(parseFloat(e.currentTarget.value)||0)}
                        >
                            <option value={0}>No Tax (0%)</option>
                            {#each taxes as tax}
                                <option value={tax.rate}>{tax.code} ({tax.rate}%)</option>
                            {/each}
                        </select>
                     </div>
                </div>

                {#if $cartTotals.discountAmount > 0}
                    <div class="flex justify-between text-sm text-red-500 font-medium" transition:slide>
                        <span>Discount ({$cart.discount.type === 'PERCENTAGE' ? $cart.discount.value + '%' : 'Fixed'})</span>
                        <span>- {currencyFormatter.format($cartTotals.discountAmount)}</span>
                    </div>
                {/if}

                {#if $cartTotals.taxAmount > 0}
                    <div class="flex justify-between text-sm text-slate-600 font-medium" transition:slide>
                        <span>Tax ({$cart.taxPercentage}%)</span>
                        <span>+ {currencyFormatter.format($cartTotals.taxAmount)}</span>
                    </div>
                {/if}

                <Separator class="my-2" />
                
                <div class="flex justify-between items-end">
                    <span class="font-bold text-slate-700 text-lg">Total</span>
                    <span class="font-extrabold text-3xl text-primary leading-none">
                        {currencyFormatter.format($cartTotals.total)}
                    </span>
                </div>
            </div>

            <Button size="lg" class="w-full h-14 text-lg font-bold rounded-2xl shadow-lg shadow-primary/25 active:scale-[0.98] transition-all" 
                disabled={$cart.items.length === 0} 
                onclick={() => showCheckout = true}>
                Pay Now
            </Button>
        </div>
    </div>
    
    <!-- Mobile Cart Button (Only visible on small screens) -->
    <div class="md:hidden fixed bottom-6 right-6 z-50">
        <Button class="rounded-full h-16 w-16 shadow-2xl relative" onclick={() => showCheckout = true} disabled={$cart.items.length === 0}>
             <ShoppingCart size={24} />
             {#if $cartTotals.itemCount > 0}
                <span class="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-xs font-bold w-6 h-6 flex items-center justify-center border-2 border-white">{$cartTotals.itemCount}</span>
             {/if}
        </Button>
    </div>
</div>

<!-- Refined Checkout Modal (Same as before but active states enhanced) -->
{#if showCheckout}
    <div class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" transition:slide>
         <div class="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-white/20 overflow-hidden" in:scale={{start:0.95}}>
            <div class="bg-slate-50 px-6 py-4 border-b flex justify-between items-center">
                <div>
                     <h3 class="font-bold text-lg">Checkout</h3>
                     <p class="text-xs text-muted-foreground">Complete payment securely.</p>
                </div>
                <div class="text-right">
                    <p class="text-xs text-muted-foreground">Total Amount</p>
                    <p class="font-bold text-primary text-lg">{currencyFormatter.format($cartTotals.total)}</p>
                </div>
            </div>
            
            <div class="p-6 space-y-6">
                 <!-- Payment Method Selector -->
                 <div class="grid grid-cols-2 gap-3">
                    <button class={cn("flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all touch-manipulation active:scale-[0.98]", paymentMethod === 'CASH' ? "border-primary bg-primary/5 text-primary" : "border-slate-100 hover:bg-slate-50 text-slate-500")} onclick={() => paymentMethod = 'CASH'}>
                        <Banknote size={28} />
                        <span class="font-bold text-sm">Cash</span>
                    </button>
                    <button class={cn("flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all touch-manipulation active:scale-[0.98]", paymentMethod === 'QRIS' ? "border-primary bg-primary/5 text-primary" : "border-slate-100 hover:bg-slate-50 text-slate-500")} onclick={() => paymentMethod = 'QRIS'}>
                        <CreditCard size={28} />
                        <span class="font-bold text-sm">QRIS / Card</span>
                    </button>
                 </div>

                 {#if paymentMethod === 'CASH'}
                    <div class="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-4" transition:slide>
                        <div>
                            <label for="cashReceived" class="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Cash Received</label>
                            <div class="relative mt-1">
                                <span class="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">Rp</span>
                                <input id="cashReceived" type="text" class="w-full h-14 pl-12 pr-4 rounded-xl border-slate-200 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 font-mono text-2xl font-bold bg-white shadow-sm"
                                    value={new Intl.NumberFormat('id-ID').format(parseFloat(cashGiven || '0'))} readonly />
                            </div>
                        </div>
                        <Numpad bind:value={cashGiven} />
                        <div class="flex justify-between items-center pt-2 border-t border-slate-200">
                             <span class="text-sm font-medium text-slate-600">Change Due</span>
                             <span class={cn("text-xl font-bold", changeDue > 0 ? "text-emerald-600" : "text-slate-400")}>
                                {currencyFormatter.format(changeDue)}
                             </span>
                        </div>
                    </div>
                 {/if}

                 <div class="flex gap-3 pt-2">
                    <Button variant="outline" class="flex-1 h-12 rounded-xl text-base touch-manipulation" onclick={() => showCheckout = false}>Cancel</Button>
                    <Button class="flex-[2] h-12 rounded-xl text-base font-bold shadow-lg shadow-primary/20 touch-manipulation" 
                        disabled={processing || (paymentMethod === 'CASH' && parseFloat(cashGiven || '0') < $cartTotals.total)}
                        onclick={handleCheckout}
                    >
                        {#if processing} <Loader2 class="animate-spin mr-2" /> {/if}
                        Confirm Payment
                    </Button>
                 </div>
            </div>
         </div>
    </div>
{/if}

<TransactionSuccessModal 
    bind:open={showSuccessModal} 
    transaction={lastTransaction} 
    onClose={() => cart.clear()}
/>

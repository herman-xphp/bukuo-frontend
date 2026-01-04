<script lang="ts">
    import { Dialog, DialogContent, DialogHeader, DialogTitle } from '$lib/components/ui/dialog';
    import { Button } from '$lib/components/ui/button';
    import { CheckCircle, Printer, Plus, Banknote, CreditCard, Receipt, Share2, Loader2 } from 'lucide-svelte';
    import { Separator } from '$lib/components/ui/separator';
    import { printReceipt, generateWhatsAppLink } from '$lib/utils/receipt';
    import html2canvas from 'html2canvas';
    import { toast } from 'svelte-sonner';

    let { 
        open = $bindable(false),
        transaction = $bindable(null),
        onClose = () => {}
    } = $props();

    let sharing = $state(false);

    const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeStyle: 'medium' });

    function handlePrint() {
        if (transaction) {
            printReceipt(transaction);
        }
    }

    async function handleShare() {
        if (!transaction) return;
        
        sharing = true;
        try {
            // Capture the receipt element as image
            const receiptEl = document.getElementById('receipt-for-share');
            if (!receiptEl) {
                // Fallback to WhatsApp text if element not found
                window.open(generateWhatsAppLink(transaction), '_blank');
                return;
            }

            const canvas = await html2canvas(receiptEl, {
                backgroundColor: '#ffffff',
                scale: 2, // Higher quality
                useCORS: true,
                logging: false
            });

            // Convert to blob
            const blob = await new Promise<Blob>((resolve) => {
                canvas.toBlob((b) => resolve(b!), 'image/png', 0.95);
            });

            const file = new File([blob], `receipt-${transaction.id}.png`, { type: 'image/png' });

            // Use Web Share API if available
            if (navigator.share && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: 'Payment Receipt',
                    text: `Payment receipt - ${currencyFormatter.format(transaction.total)}`
                });
            } else {
                // Fallback: Download image
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `receipt-${transaction.id}.png`;
                a.click();
                URL.revokeObjectURL(url);
                toast.success('Receipt image downloaded!');
            }
        } catch (err) {
            console.error('Share failed:', err);
            // Fallback to WhatsApp text
            window.open(generateWhatsAppLink(transaction), '_blank');
        } finally {
            sharing = false;
        }
    }

    function handleNewTransaction() {
        open = false;
        onClose();
    }
</script>

<Dialog bind:open onOpenChange={(v) => !v && handleNewTransaction()}>
    <DialogContent showOverlay={false} class="sm:max-w-[400px] p-0 overflow-hidden border-none shadow-none bg-transparent gap-0">
        
        <!-- Ticket / Receipt Card -->
        <div class="bg-background rounded-3xl overflow-hidden shadow-2xl m-4 flex flex-col items-center relative animate-in slide-in-from-bottom-5 fade-in duration-300">
            
            <!-- Shareable Content (This part will be captured for sharing) -->
            <div id="receipt-for-share">
                <!-- Top Success Section -->
                <div class="w-full bg-green-500 pt-8 pb-12 px-6 flex flex-col items-center text-white relative">
                    <!-- Decorative Circles -->
                    <div class="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
                    <div class="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-8 -mb-8 blur-xl"></div>

                    <!-- Animated Check Icon -->
                    <div class="relative mb-4">
                        <div class="absolute inset-0 bg-white/25 rounded-full animate-ping"></div>
                        <div class="bg-white text-green-600 rounded-full p-3 shadow-lg relative z-10">
                            <CheckCircle size={40} strokeWidth={3} />
                        </div>
                    </div>
                    
                    <h2 class="text-2xl font-bold tracking-tight mb-1">Payment Successful</h2>
                    <p class="text-green-100 text-sm font-medium">{dateFormatter.format(new Date(transaction?.date || new Date()))}</p>
                </div>

                <!-- Receipt Details -->
                <div class="w-full px-6 -mt-6 relative z-10 bg-background pb-4">
                    <div class="bg-card rounded-xl p-4 shadow-sm border border-border/50">
                        <div class="text-center mb-4">
                            <span class="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Total Amount</span>
                            <div class="text-3xl font-extrabold text-foreground mt-1 tracking-tight">
                                {currencyFormatter.format(transaction?.total || 0)}
                            </div>
                        </div>
                        
                        <Separator class="my-4 border-dashed" />
                        
                        <div class="space-y-3">
                             <div class="flex justify-between items-center text-sm">
                                <span class="text-muted-foreground">Payment Method</span>
                                <span class="font-bold flex items-center gap-1.5">
                                    {#if transaction?.method === 'CASH'}
                                        <Banknote size={14} class="text-primary" />
                                    {:else}
                                        <CreditCard size={14} class="text-primary" />
                                    {/if}
                                    {transaction?.method || '-'}
                                </span>
                            </div>
                            <div class="flex justify-between items-center text-sm">
                                <span class="text-muted-foreground">Amount Paid</span>
                                <span class="font-medium">{currencyFormatter.format(transaction?.amount_paid || 0)}</span>
                            </div>
                            {#if transaction?.change > 0}
                                <div class="flex justify-between items-center text-sm">
                                    <span class="text-muted-foreground">Change Due</span>
                                    <span class="font-bold text-green-600">{currencyFormatter.format(transaction.change)}</span>
                                </div>
                            {/if}
                        </div>

                        <div class="mt-4 pt-3 border-t border-dashed flex justify-between items-end">
                            <div class="text-xs text-muted-foreground">
                                <span class="block font-medium mb-0.5">Invoice ID</span>
                                <span class="font-mono bg-muted px-1.5 py-0.5 rounded">{transaction?.id || '-'}</span>
                            </div>
                            <div class="text-right">
                                 <Receipt size={24} class="text-muted-foreground/20 ml-auto" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Actions (NOT included in share) -->
            <div class="w-full p-6 pt-2 space-y-3">
                <div class="grid grid-cols-2 gap-3">
                    <Button variant="outline" class="h-11 rounded-xl gap-2 hover:bg-green-50 hover:text-green-700 hover:border-green-200 transition-colors" onclick={handlePrint}>
                        <Printer size={18} /> Print
                    </Button>
                    <Button variant="outline" class="h-11 rounded-xl gap-2 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors" onclick={handleShare} disabled={sharing}>
                        {#if sharing}
                            <Loader2 size={18} class="animate-spin" />
                        {:else}
                            <Share2 size={18} />
                        {/if}
                        Share
                    </Button>
                </div>
                <Button class="w-full h-12 rounded-xl text-md font-bold shadow-lg shadow-green-500/20 bg-green-600 hover:bg-green-700" onclick={handleNewTransaction}>
                    Back to POS
                </Button>
            </div>

        </div>
    </DialogContent>
</Dialog>

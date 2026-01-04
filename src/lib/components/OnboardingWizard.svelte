<script lang="ts">
    import { Dialog, DialogContent } from "$lib/components/ui/dialog";
    import { Button } from "$lib/components/ui/button";
    import { Badge } from "$lib/components/ui/badge";
    import { Loader2, Store, Briefcase, Utensils, Construction, CheckCircle2, ArrowRight, Sparkles } from "lucide-svelte";
    import { fade, fly, scale } from "svelte/transition";
    import { cn } from "$lib/utils";
    import { authState } from "$lib/stores/auth.svelte";
    import { onboardingService } from "$lib/services/onboarding";
    import { toast } from "svelte-sonner";

    let { open = $bindable(false) } = $props();

    let step = $state(1);
    let selectedIndustry = $state<string | null>(null);
    let isSeeding = $state(false);

    const industries = [
        { id: 'RETAIL', name: 'Retail / Dagang', icon: Store, desc: 'Toko baju, minimarket, distributor, dll.' },
        { id: 'SERVICE', name: 'Jasa / Service', icon: Briefcase, desc: 'Konsultan, bengkel, laundry, barbershop.' },
        { id: 'F&B', name: 'Kuliner / Cafe', icon: Utensils, desc: 'Restoran, kedai kopi, catering.' },
        { id: 'CONSTRUCTION', name: 'Kontraktor', icon: Construction, desc: 'Proyek bangunan, renovasi, infrastruktur.' }
    ];

    async function handleNext() {
        if (step === 1 && !selectedIndustry) {
            toast.error("Silakan pilih bidang usaha Anda lebih dulu.");
            return;
        }

        if (step === 1) {
            step = 2;
        } else if (step === 2) {
            await startSeeding();
        } else {
            completeOnboarding();
        }
    }

    async function skipOnboarding() {
        try {
            await onboardingService.complete({
                industry: selectedIndustry || 'GENERAL',
                seed_data: false
            });
            if (authState.company) {
                // Trigger setter to update localStorage
                authState.company = { ...authState.company, onboarded: true };
            }
            open = false;
            toast.info("Onboarding dilewati.");
        } catch (err: any) {
             toast.error("Gagal melewati onboarding: " + err.message);
        }
    }

    async function startSeeding() {
        isSeeding = true;
        
        try {
            await onboardingService.complete({
                industry: selectedIndustry!,
                seed_data: true
            });
            
            if (authState.company) {
                // Trigger setter to update localStorage
                authState.company = { ...authState.company, onboarded: true };
            }
            step = 3;
        } catch (err: any) {
            toast.error("Gagal menyiapkan data: " + err.message);
        } finally {
            isSeeding = false;
        }
    }

    function completeOnboarding() {
        open = false;
        toast.success("Setup selesai! Selamat menjelajah Bukuo.");
    }
</script>

<Dialog bind:open>
    <DialogContent class="sm:max-w-[500px] p-0 overflow-hidden border-none shadow-2xl bg-background/80 backdrop-blur-xl">
        <div class="p-8">
            {#if step === 1}
                <div in:fly={{ y: 20, duration: 400 }} class="space-y-6">
                    <div class="space-y-2">
                        <Badge variant="secondary" class="bg-indigo-500/10 text-indigo-500 border-indigo-500/20">Langkah 1/3</Badge>
                        <h2 class="text-3xl font-black tracking-tight text-foreground">Apa bidang usaha Anda?</h2>
                        <p class="text-muted-foreground">Kami akan menyesuaikan Bagan Akun (COA) dan fitur sesuai industri Anda.</p>
                    </div>

                    <div class="grid grid-cols-1 gap-3">
                        {#each industries as ind}
                            <button 
                                class={cn(
                                    "flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all group active:scale-[0.98]",
                                    selectedIndustry === ind.id 
                                        ? "border-indigo-600 bg-indigo-500/5 ring-4 ring-indigo-500/10" 
                                        : "border-border hover:border-indigo-300 hover:bg-muted/50"
                                )}
                                onclick={() => selectedIndustry = ind.id}
                            >
                                <div class={cn(
                                    "p-3 rounded-xl transition-colors",
                                    selectedIndustry === ind.id ? "bg-indigo-600 text-white" : "bg-muted text-muted-foreground group-hover:bg-indigo-100 group-hover:text-indigo-600"
                                )}>
                                    <ind.icon class="w-6 h-6" />
                                </div>
                                <div class="flex-1">
                                    <p class="font-bold text-foreground">{ind.name}</p>
                                    <p class="text-xs text-muted-foreground">{ind.desc}</p>
                                </div>
                                {#if selectedIndustry === ind.id}
                                    <div in:scale class="bg-indigo-600 text-white rounded-full p-1">
                                        <CheckCircle2 class="w-4 h-4" />
                                    </div>
                                {/if}
                            </button>
                        {/each}
                    </div>
                </div>
            {:else if step === 2}
                <div in:fly={{ y: 20, duration: 400 }} class="space-y-8 text-center py-4">
                    <div class="space-y-2">
                        <Badge variant="secondary" class="bg-amber-500/10 text-amber-500 border-amber-500/20">Langkah 2/3</Badge>
                        <h2 class="text-3xl font-black tracking-tight text-foreground">Ingin mencoba dengan data contoh?</h2>
                        <p class="text-muted-foreground px-4">Kami akan mengisi Dashboard Anda dengan transaksi dummy agar Anda bisa langsung melihat kehebatan Bukuo.</p>
                    </div>

                    <div class="relative py-8">
                        <div class="absolute inset-0 bg-indigo-500/5 blur-3xl rounded-full"></div>
                        <div class="relative flex justify-center">
                            <div class="h-24 w-24 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-3xl shadow-xl shadow-indigo-500/20 flex items-center justify-center animate-pulse">
                                <Sparkles class="w-12 h-12 text-white" />
                            </div>
                        </div>
                    </div>

                    <div class="bg-muted/30 p-4 rounded-xl border border-dashed border-border text-sm text-muted-foreground">
                        <p>Data ini mencakup: 10 Produk, 5 Supplier, dan laporan keuangan satu bulan terakhir.</p>
                    </div>
                </div>
            {:else if step === 3}
                <div in:fly={{ y: 20, duration: 400 }} class="space-y-8 text-center py-4">
                    <div class="space-y-2">
                        <div class="flex justify-center mb-4">
                            <div class="h-20 w-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center">
                                <CheckCircle2 class="w-12 h-12" />
                            </div>
                        </div>
                        <h2 class="text-3xl font-black tracking-tight text-foreground">Siap Beraksi!</h2>
                        <p class="text-muted-foreground">Persiapan selesai. Anda sekarang memiliki akun Bukuo yang siap digunakan untuk mengelola bisnis Anda.</p>
                    </div>

                    <div class="bg-indigo-600/5 border border-indigo-600/10 p-6 rounded-2xl">
                        <p class="text-indigo-600 font-bold mb-1">Tips Pro:</p>
                        <p class="text-sm text-indigo-600/80">Cek menu "Bantuan" di sidebar jika Anda memerlukan tutorial langkah demi langkah.</p>
                    </div>
                </div>
            {/if}
        </div>

        <div class="p-6 bg-muted/30 border-t flex gap-3">
            {#if step < 3}
                <Button variant="ghost" class="flex-1 h-12 rounded-xl" onclick={skipOnboarding}>Lewati</Button>
                <Button 
                    class="flex-[2] h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 gap-2 overflow-hidden relative"
                    onclick={handleNext}
                    disabled={isSeeding}
                >
                    {#if isSeeding}
                        <Loader2 class="w-5 h-5 animate-spin" />
                        Sedang Menyiapkan...
                    {:else}
                        {step === 1 ? 'Lanjut' : 'Terapkan & Mulai'}
                        <ArrowRight class="w-5 h-5" />
                    {/if}
                </Button>
            {:else}
                <Button 
                    class="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-500/30"
                    onclick={completeOnboarding}
                >
                    Ayo Mulai!
                </Button>
            {/if}
        </div>
    </DialogContent>
</Dialog>

<style>
    :global(.glass-card) {
        background: rgba(var(--background), 0.8);
        backdrop-filter: blur(12px);
    }
</style>

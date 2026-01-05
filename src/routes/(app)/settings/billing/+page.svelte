<script lang="ts">
    import { onMount } from 'svelte';
    import { companyService, uploadService } from '$lib/services/modules';
    import { Button } from '$lib/components/ui/button';
    import {
        Card,
        CardContent,
        CardDescription,
        CardFooter,
        CardHeader,
        CardTitle
    } from "$lib/components/ui/card";
    import { Badge } from '$lib/components/ui/badge';
    import {
        Dialog,
        DialogContent,
        DialogDescription,
        DialogFooter,
        DialogHeader,
        DialogTitle,
    } from "$lib/components/ui/dialog";
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
    import { Check, Loader2, AlertCircle, Upload, FileText, Smartphone, CreditCard, Wallet, Building2, Crown, Zap } from 'lucide-svelte';
    import { toast } from 'svelte-sonner';
    import type { Company } from '$lib/types';
    
    let loading = true;
    let company: Company | null = null;
    let upgrading = false;
    let selectedPlan = '';
    
    // Payment State
    let showPaymentModal = false;
    let paymentRefInput = '';
    let paymentMethod = 'manual';
    
    // Upload State
    let selectedFile: File | null = null;
    let paymentProofUrl = '';
    let uploadingProof = false;

    // Plans Configuration
    const plans = [
        {
            id: 'Starter',
            name: 'Starter',
            price: 'Free',
            description: 'Essential tools for freelancers and small businesses',
            features: ['Single User', 'Basic Invoicing', 'Expense Tracking', '50 Invoices/mo'],
            icon: Building2,
            color: 'text-slate-600',
            borderColor: 'border-slate-200'
        },
        {
            id: 'Pro',
            name: 'Pro',
            price: 'Rp 99.000',
            period: '/mo',
            popular: true,
            description: 'Perfect for growing businesses needing more power',
            features: ['Up to 5 Users', 'Unlimited Invoices', 'Financial Reports', 'Inventory Management', 'Fixed Assets', 'Purchasing'],
            icon: Zap,
            color: 'text-blue-600',
            borderColor: 'border-blue-200 ring-2 ring-blue-500/20'
        },
        {
            id: 'Enterprise',
            name: 'Enterprise',
            price: 'Rp 299.000',
            period: '/mo',
            description: 'Advanced control and support for large organizations',
            features: ['Unlimited Users', 'Payroll Management', 'Advanced Reports', 'API Access', 'Priority Support', 'Custom Roles', 'Audit Logs'],
            icon: Crown,
            color: 'text-purple-600',
            borderColor: 'border-purple-200'
        }
    ];

    onMount(async () => {
        try {
            const res = await companyService.get();
            company = res.data;
        } catch (error) {
            console.error(error);
            toast.error('Gagal memuat informasi paket');
        } finally {
            loading = false;
        }
    });

    function requestUpgrade(planId: string) {
        selectedPlan = planId;
        if (plans.find(p => p.id === planId)?.price === 'Free') {
            confirmUpgrade();
        } else {
            paymentRefInput = '';
            paymentMethod = 'manual';
            selectedFile = null;
            paymentProofUrl = '';
            showPaymentModal = true;
        }
    }

    async function handleFileSelect(e: Event) {
        const input = e.target as HTMLInputElement;
        if (input.files && input.files.length > 0) {
            selectedFile = input.files[0];
            uploadingProof = true;
            try {
                const res = await uploadService.upload(selectedFile);
                if (res && res.url) {
                    paymentProofUrl = res.url;
                    toast.success('Bukti pembayaran berhasil diupload');
                }
            } catch (error) {
                console.error(error);
                toast.error('Gagal upload bukti pembayaran');
                selectedFile = null;
            } finally {
                uploadingProof = false;
            }
        }
    }

    async function confirmUpgrade() {
        upgrading = true;
        try {
            await companyService.updatePlan(selectedPlan, paymentRefInput, paymentProofUrl);
            toast.success(`Berhasil upgrade ke paket ${selectedPlan}`);
            const res = await companyService.get();
            company = res.data;
            showPaymentModal = false;
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || 'Gagal upgrade paket');
        } finally {
            upgrading = false;
        }
    }
</script>

<div class="space-y-8 max-w-6xl mx-auto py-8">
    <div class="text-center space-y-4">
        <h1 class="text-4xl font-extrabold tracking-tight lg:text-5xl">Upgrade Your Growth</h1>
        <p class="text-xl text-muted-foreground max-w-2xl mx-auto">
            Choose the plan that fits your business stage. Unlock premium features and scale without limits.
        </p>
    </div>

    {#if loading}
        <div class="flex justify-center p-12">
            <Loader2 class="h-10 w-10 animate-spin text-primary" />
        </div>
    {:else if company}
        <div class="grid gap-8 lg:grid-cols-3 items-start">
            {#each plans as plan}
                <div class="relative group">
                    {#if plan.popular && company.plan !== plan.id}
                        <div class="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-4 py-1 rounded-full text-sm font-medium shadow-lg z-10">
                            Most Popular
                        </div>
                    {/if}
                    
                    <Card class="relative transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full flex flex-col {company.plan === plan.id ? 'border-primary shadow-md bg-primary/5' : plan.borderColor}">
                        <CardHeader>
                            <div class="flex justify-between items-start mb-4">
                                <div class="p-3 rounded-lg bg-background shadow-sm ring-1 ring-slate-100">
                                    <svelte:component this={plan.icon} class="h-6 w-6 {plan.color}" />
                                </div>
                                {#if company.plan === plan.id}
                                    <Badge variant={company.plan_status === 'PENDING_VERIFICATION' ? 'outline' : 'default'} class={company.plan_status === 'PENDING_VERIFICATION' ? 'border-yellow-500 text-yellow-600' : 'bg-primary'}>
                                        {company.plan_status === 'PENDING_VERIFICATION' ? 'Verifying' : 'Active Plan'}
                                    </Badge>
                                {/if}
                            </div>
                            <CardTitle class="text-2xl">{plan.name}</CardTitle>
                            <CardDescription class="mt-2 text-base">{plan.description}</CardDescription>
                            <div class="mt-4 flex items-baseline">
                                <span class="text-4xl font-extrabold tracking-tight">{plan.price}</span>
                                {#if plan.period}
                                    <span class="ml-1 text-muted-foreground">{plan.period}</span>
                                {/if}
                            </div>
                        </CardHeader>
                        <CardContent class="flex-1">
                            <ul class="space-y-3">
                                {#each plan.features as feature}
                                    <li class="flex items-start gap-3">
                                        <div class="mt-1 p-0.5 rounded-full bg-green-100 text-green-600">
                                            <Check class="h-3 w-3" />
                                        </div>
                                        <span class="text-sm text-slate-600">{feature}</span>
                                    </li>
                                {/each}
                            </ul>
                        </CardContent>
                        <CardFooter class="pt-6">
                            {#if company.plan === plan.id}
                                <Button disabled class="w-full" variant="outline">
                                    {company.plan_status === 'PENDING_VERIFICATION' ? 'Processing...' : 'Current Plan'}
                                </Button>
                            {:else}
                                <Button 
                                    class="w-full {plan.popular ? 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white border-0' : ''}" 
                                    variant={plan.id === 'Starter' ? 'outline' : 'default'}
                                    onclick={() => requestUpgrade(plan.id)}
                                >
                                    {plan.id === 'Starter' ? 'Downgrade' : 'Get Started'}
                                </Button>
                            {/if}
                        </CardFooter>
                    </Card>
                </div>
            {/each}
        </div>
        
        <div class="mt-8 rounded-xl border bg-slate-50 p-6 flex gap-4 items-start">
             <div class="p-2 bg-white rounded-full shadow-sm">
                <AlertCircle class="h-5 w-5 text-blue-600" />
             </div>
             <div class="space-y-1">
                 <h4 class="font-medium text-slate-900">Important Note</h4>
                 <p class="text-sm text-slate-600">
                     Upgrades are activated immediately after payment proof submission ("Trust System"). Our team will verify the transaction within 24 hours. Invalid payments may lead to plan suspension.
                 </p>
             </div>
        </div>
    {/if}

    <Dialog bind:open={showPaymentModal}>
        <DialogContent class="sm:max-w-[425px]">
            <DialogHeader>
                <DialogTitle>Complete Subscription</DialogTitle>
                <DialogDescription>
                    Secure your <strong>{selectedPlan} Plan</strong> access.
                </DialogDescription>
            </DialogHeader>

            <!-- Payment Method Tabs -->
            <div class="grid grid-cols-3 gap-3 py-4">
                <button 
                    class="flex flex-col items-center justify-center p-3 border rounded-xl transition-all duration-200 {paymentMethod === 'manual' ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-500' : 'bg-white hover:bg-slate-50 text-slate-600'}"
                    onclick={() => paymentMethod = 'manual'}
                >
                    <Building2 class="h-5 w-5 mb-2" />
                    <span class="text-xs font-semibold">Bank Transfer</span>
                </button>
                <button 
                    class="flex flex-col items-center justify-center p-3 border rounded-xl bg-slate-50 opacity-50 cursor-not-allowed"
                >
                    <Wallet class="h-5 w-5 mb-2" />
                    <span class="text-xs font-semibold">E-Wallet</span>
                </button>
                <button 
                    class="flex flex-col items-center justify-center p-3 border rounded-xl bg-slate-50 opacity-50 cursor-not-allowed"
                >
                    <CreditCard class="h-5 w-5 mb-2" />
                    <span class="text-xs font-semibold">Credit Card</span>
                </button>
            </div>

            <div class="grid gap-5">
                {#if paymentMethod === 'manual'}
                    <!-- Bank Card UI -->
                    <div class="relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white shadow-lg">
                        <div class="absolute top-0 right-0 -mr-4 -mt-4 h-24 w-24 rounded-full bg-white/10 blur-xl"></div>
                        <div class="relative z-10">
                            <div class="flex items-center justify-between mb-6">
                                <span class="font-bold tracking-wider">BCA</span>
                                <Smartphone class="h-5 w-5 text-white/80" />
                            </div>
                            <div class="space-y-1 mb-6">
                                <p class="text-xs text-slate-400">Account Number</p>
                                <p class="font-mono text-xl tracking-widest">123 456 7890</p>
                            </div>
                            <div class="flex justify-between items-end">
                                <div>
                                    <p class="text-xs text-slate-400">Account Name</p>
                                    <p class="font-medium">PT BUKUO TEKNOLOGI</p>
                                </div>
                                <div class="text-right">
                                     <p class="text-xs text-slate-400">Amount</p>
                                     <p class="font-bold text-lg text-green-400">{plans.find(p => p.id === selectedPlan)?.price}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="space-y-4">
                        <div class="space-y-2">
                             <Label class="text-sm font-medium">Upload Proof of Payment</Label>
                             <div class="relative group">
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    onchange={handleFileSelect} 
                                    disabled={uploadingProof}
                                    class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
                                />
                                <div class="border-2 border-dashed border-slate-200 rounded-xl p-4 flex items-center justify-center gap-3 transition-colors group-hover:border-blue-400 group-hover:bg-blue-50/50">
                                    {#if uploadingProof}
                                        <Loader2 class="h-5 w-5 animate-spin text-blue-600" />
                                        <span class="text-sm text-slate-500">Uploading...</span>
                                    {:else if paymentProofUrl}
                                        <Check class="h-5 w-5 text-green-500" />
                                        <span class="text-sm text-green-600 font-medium">Image Uploaded</span>
                                    {:else}
                                        <div class="p-2 bg-slate-100 rounded-full text-slate-500">
                                            <Upload class="h-5 w-5" />
                                        </div>
                                        <div class="text-left">
                                            <p class="text-sm font-medium text-slate-700">Click to upload image</p>
                                            <p class="text-xs text-slate-500">JPG, PNG up to 5MB</p>
                                        </div>
                                    {/if}
                                </div>
                             </div>
                        </div>

                        <div class="space-y-2">
                            <Label htmlFor="ref">Reference ID / Notes</Label>
                            <Input id="ref" class="rounded-lg border-slate-200 focus:border-blue-500 focus:ring-blue-500" bind:value={paymentRefInput} placeholder="e.g. TRX-88291..." />
                        </div>
                    </div>
                {/if}
            </div>
            <DialogFooter class="mt-4">
                <Button variant="ghost" onclick={() => showPaymentModal = false}>Cancel</Button>
                <Button onclick={confirmUpgrade} disabled={upgrading || !paymentRefInput || !paymentProofUrl} class="bg-blue-600 hover:bg-blue-700 text-white">
                    {#if upgrading}
                        <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                    {/if}
                    Confirm & Activate
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
</div>

<script lang="ts">
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { salesService, contactsService, bankingService } from '$lib/services/modules';
    import type { Contact, Invoice, BankAccount } from '$lib/types';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
    import {
        Card,
        CardContent,
        CardDescription,
        CardFooter,
        CardHeader,
        CardTitle
    } from "$lib/components/ui/card";
    import {
        Table,
        TableBody,
        TableCell,
        TableHead,
        TableHeader,
        TableRow
    } from "$lib/components/ui/table";
    import { Textarea } from '$lib/components/ui/textarea';
    import { ArrowLeft, Loader2 } from 'lucide-svelte';
    import { formatCurrency } from '$lib/utils';
    import { toast } from 'svelte-sonner';

    let loading = false;
    let submitting = false;
    let customers: Contact[] = [];
    let bankAccounts: BankAccount[] = [];
    let allInvoices: Invoice[] = [];
    
    // Form State
    let selectedCustomerId = '';
    let selectedBankAccountId = '';
    let paymentDate = new Date().toISOString().split('T')[0];
    let paymentMethod: 'CASH' | 'TRANSFER' | 'CHECK' = 'TRANSFER';
    let notes = '';

    // Selection State
    let selectedInvoices: Record<string, boolean> = {}; // invoice_id -> true
    let paymentAmounts: Record<string, number> = {}; // invoice_id -> amount

    onMount(async () => {
        loading = true;
        try {
            const [contactsRes, banksRes, invoicesRes] = await Promise.all([
                contactsService.list({ type: 'CUSTOMER' }),
                bankingService.listAccounts(),
                salesService.listInvoices()
            ]);
            
            customers = contactsRes.data || [];
            bankAccounts = banksRes.data || [];
            allInvoices = invoicesRes.data || [];
        } catch (error) {
            console.error('Failed to load data:', error);
            toast.error('Gagal memuat data');
        } finally {
            loading = false;
        }
    });

    $: filteredInvoices = allInvoices.filter(inv => {
        if (inv.status === 'DRAFT' || inv.status === 'CANCELLED' || inv.status === 'PAID' || inv.customer_id !== selectedCustomerId) return false;
        return true;
    });

    function handleSelectInvoice(inv: Invoice, checked: boolean) {
        selectedInvoices[inv.id] = checked;
        if (checked) {
            const paid = (inv as any).paid_amount || 0;
            const remaining = inv.total - paid;
            paymentAmounts[inv.id] = remaining > 0 ? remaining : 0;
        } else {
            delete paymentAmounts[inv.id];
        }
    }

    $: totalPayment = Object.keys(selectedInvoices).reduce((sum, id) => {
        if (selectedInvoices[id]) {
            return sum + (paymentAmounts[id] || 0);
        }
        return sum;
    }, 0);

    async function handleSubmit() {
        if (!selectedCustomerId) {
            toast.error('Pilih pelanggan terlebih dahulu');
            return;
        }
        if (!selectedBankAccountId) {
            toast.error('Pilih akun bank penerima');
            return;
        }
        if (totalPayment <= 0) {
            toast.error('Total pembayaran harus lebih dari 0');
            return;
        }

        const invoicesToPay = Object.keys(selectedInvoices)
            .filter(id => selectedInvoices[id] && paymentAmounts[id] > 0)
            .map(id => ({
                invoice_id: id,
                paid_amount: paymentAmounts[id]
            }));

        if (invoicesToPay.length === 0) {
            toast.error('Pilih minimal satu invoice untuk dibayar');
            return;
        }

        submitting = true;
        try {
            await salesService.receivePayment({
                contact_id: selectedCustomerId,
                bank_account_id: selectedBankAccountId,
                payment_date: paymentDate,
                method: paymentMethod,
                notes: notes,
                invoices: invoicesToPay
            });
            toast.success('Pembayaran berhasil dicatat');
            goto('/sales/invoices');
        } catch (error: any) {
            console.error('Payment error:', error);
            const msg = error.error || error.message || 'Gagal menyimpan pembayaran';
            toast.error(msg);
        } finally {
            submitting = false;
        }
    }
</script>

<div class="space-y-6">
    <div class="flex items-center gap-4">
        <Button variant="outline" size="icon" href="/sales/invoices">
            <ArrowLeft class="h-4 w-4" />
        </Button>
        <div>
            <h1 class="text-3xl font-bold tracking-tight">Terima Pembayaran</h1>
            <p class="text-muted-foreground">Catat penerimaan pembayaran dari pelanggan</p>
        </div>
    </div>

    {#if loading}
        <div class="flex justify-center p-8">
            <Loader2 class="h-8 w-8 animate-spin text-primary" />
        </div>
    {:else}
        <div class="grid gap-6 md:grid-cols-3">
            <!-- Sidebar: Details -->
            <Card class="md:col-span-1 h-fit">
                <CardHeader>
                    <CardTitle>Informasi Pembayaran</CardTitle>
                </CardHeader>
                <CardContent class="space-y-4">
                    <div class="space-y-2">
                        <Label>Pelanggan</Label>
                        <select 
                            bind:value={selectedCustomerId} 
                            class="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value="">-- Pilih Pelanggan --</option>
                            {#each customers as cust}
                                <option value={cust.id}>{cust.name}</option>
                            {/each}
                        </select>
                    </div>

                    <div class="space-y-2">
                        <Label>Akun Setoran (Bank/Kas)</Label>
                        <select 
                            bind:value={selectedBankAccountId}
                            class="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value="">-- Pilih Akun --</option>
                            {#each bankAccounts as acc}
                                <option value={acc.id}>{acc.bank_name} - {acc.account_number} ({acc.currency_code})</option>
                            {/each}
                        </select>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div class="space-y-2">
                            <Label>Tanggal Bayar</Label>
                            <Input type="date" bind:value={paymentDate} />
                        </div>
                        <div class="space-y-2">
                            <Label>Metode</Label>
                            <select 
                                bind:value={paymentMethod}
                                class="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value="TRANSFER">Transfer</option>
                                <option value="CASH">Tunai</option>
                                <option value="CHECK">Cek/Giro</option>
                            </select>
                        </div>
                    </div>

                    <div class="space-y-2">
                        <Label>Catatan</Label>
                        <Textarea bind:value={notes} placeholder="Nomor referensi bukti bayar..." />
                    </div>

                    <div class="pt-4 border-t">
                        <div class="flex justify-between items-center mb-4">
                            <span class="text-sm font-medium">Total Diterima</span>
                            <span class="text-xl font-bold text-primary">{formatCurrency(totalPayment)}</span>
                        </div>
                        <Button class="w-full" on:click={handleSubmit} disabled={submitting || totalPayment <= 0}>
                            {#if submitting}
                                <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                                Menyimpan...
                            {:else}
                                Simpan Pembayaran
                            {/if}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <!-- Main: Invoice List -->
            <Card class="md:col-span-2 min-h-[500px]">
                <CardHeader>
                    <CardTitle>Tagihan Belum Lunas</CardTitle>
                    <CardDescription>
                        {#if !selectedCustomerId}
                            Pilih pelanggan untuk melihat tagihan.
                        {:else if filteredInvoices.length === 0}
                            Tidak ada tagihan yang perlu dibayar untuk pelanggan ini.
                        {:else}
                            Ceklist tagihan yang akan dibayar.
                        {/if}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {#if selectedCustomerId && filteredInvoices.length > 0}
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead class="w-[50px]"></TableHead>
                                    <TableHead>No. Invoice</TableHead>
                                    <TableHead>Jatuh Tempo</TableHead>
                                    <TableHead class="text-right">Total Tagihan</TableHead>
                                    <TableHead class="text-right">Sisa Tagihan</TableHead>
                                    <TableHead class="w-[180px] text-right">Bayar</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {#each filteredInvoices as inv (inv.id)}
                                    {@const paid = (inv as any).paid_amount || 0}
                                    {@const remaining = inv.total - paid}
                                    <TableRow>
                                        <TableCell>
                                            <input 
                                                type="checkbox" 
                                                class="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                                checked={selectedInvoices[inv.id] || false}
                                                on:change={(e) => handleSelectInvoice(inv, e.currentTarget.checked)}
                                            />
                                        </TableCell>
                                        <TableCell class="font-medium">
                                            {inv.invoice_no}
                                            <div class="text-xs text-muted-foreground">{inv.invoice_date}</div>
                                        </TableCell>
                                        <TableCell>{inv.due_date}</TableCell>
                                        <TableCell class="text-right">{formatCurrency(inv.total)}</TableCell>
                                        <TableCell class="text-right text-red-600 font-medium">
                                            {formatCurrency(remaining)}
                                        </TableCell>
                                        <TableCell>
                                            {#if selectedInvoices[inv.id]}
                                                <Input 
                                                    type="number" 
                                                    class="text-right h-8" 
                                                    bind:value={paymentAmounts[inv.id]} 
                                                    min="0"
                                                    max={remaining}
                                                />
                                            {:else}
                                                <span class="text-muted-foreground text-sm flex justify-end">-</span>
                                            {/if}
                                        </TableCell>
                                    </TableRow>
                                {/each}
                            </TableBody>
                        </Table>
                    {/if}
                </CardContent>
            </Card>
        </div>
    {/if}
</div>

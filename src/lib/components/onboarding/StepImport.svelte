<script lang="ts">
	import { Button } from "$lib/components/ui/button";
	import * as Tabs from "$lib/components/ui/tabs";
    import { api } from "$lib/api";
    import type { ApiResponse } from "$lib/types";
	import { toast } from "svelte-sonner";
    import { Loader2, Upload, FileSpreadsheet, CheckCircle2, AlertCircle } from "lucide-svelte";
    import { onMount } from "svelte";

	let { onFinish, onPrev } = $props<{ onFinish: () => void, onPrev: () => void }>();
	
    let activeTab = $state("contacts");
    
    interface ImportResult {
        total: number;
        successful: number;
        failed: number;
        errors: string[];
    }

    // Upload State
    let uploadingContacts = $state(false);
    let contactsResult = $state<ImportResult | null>(null);

    let uploadingProducts = $state(false);
    let productsResult = $state<ImportResult | null>(null);

    // File inputs
    let contactFileInput: HTMLInputElement;
    let productFileInput: HTMLInputElement;

    async function handleUpload(type: 'contacts' | 'products', file: File) {
        if (!file) return;
        
        const formData = new FormData();
        formData.append("file", file);

        try {
            if (type === 'contacts') {
                uploadingContacts = true;
                const res = await api.post<ApiResponse<ImportResult>>("/contacts/import", formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                contactsResult = res.data;
                toast.success(`Imported ${res.data.successful} contacts`);
            } else {
                uploadingProducts = true;
                const res = await api.post<ApiResponse<ImportResult>>("/products/import", formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                productsResult = res.data;
                toast.success(`Imported ${res.data.successful} products`);
            }
        } catch (e) {
            console.error(e);
            toast.error("Upload failed", { description: e instanceof Error ? e.message : "Unknown error" });
        } finally {
             if (type === 'contacts') uploadingContacts = false;
             else uploadingProducts = false;
        }
    }

    function triggerFile(type: 'contacts' | 'products') {
        if (type === 'contacts') contactFileInput.click();
        else productFileInput.click();
    }
</script>

<div class="space-y-6 max-w-2xl mx-auto">
	<div class="space-y-2 text-center">
		<h2 class="text-xl font-semibold">Import Data</h2>
		<p class="text-sm text-muted-foreground">Upload your existing data or skip to finish.</p>
	</div>

    <Tabs.Root value={activeTab} onValueChange={(v) => activeTab = v} class="w-full">
        <Tabs.List class="grid w-full grid-cols-2">
            <Tabs.Trigger value="contacts">Contacts (Customers/Suppliers)</Tabs.Trigger>
            <Tabs.Trigger value="products">Products (Goods/Services)</Tabs.Trigger>
        </Tabs.List>
        
        <!-- CONTACTS -->
        <Tabs.Content value="contacts" class="space-y-4 py-4">
            <div class="border-2 border-dashed rounded-lg p-10 flex flex-col items-center justify-center text-center gap-4 hover:bg-muted/50 transition-colors">
                <div class="p-4 bg-primary/10 rounded-full text-primary">
                    <FileSpreadsheet class="h-8 w-8" />
                </div>
                <div class="space-y-1">
                    <h3 class="font-medium">Upload Contacts Excel</h3>
                    <p class="text-sm text-muted-foreground">Supports .xlsx files (Name, Type, Email...)</p>
                </div>
                <input 
                    type="file" 
                    accept=".xlsx" 
                    class="hidden" 
                    bind:this={contactFileInput}
                    onchange={(e) => e.currentTarget.files?.[0] && handleUpload('contacts', e.currentTarget.files[0])}
                />
                <Button variant="secondary" onclick={() => triggerFile('contacts')} disabled={uploadingContacts}>
                     {#if uploadingContacts}
                        <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                        Uploading...
                    {:else}
                        <Upload class="mr-2 h-4 w-4" />
                        Select File
                    {/if}
                </Button>
                <!-- TODO: Add Download Template Link -->
                <!-- <a href="/templates/contacts_template.xlsx" class="text-xs text-primary hover:underline">Download Template</a> -->
            </div>

            {#if contactsResult}
                 <div class="rounded-lg border p-4 bg-muted/20 space-y-2">
                    <div class="flex items-center gap-2 font-medium">
                        {#if contactsResult.failed === 0}
                            <CheckCircle2 class="h-4 w-4 text-green-500" />
                        {:else}
                            <AlertCircle class="h-4 w-4 text-yellow-500" />
                        {/if}
                        Import Results
                    </div>
                    <div class="text-sm grid grid-cols-3 gap-4">
                        <div>Total: {contactsResult.total}</div>
                        <div class="text-green-600">Success: {contactsResult.successful}</div>
                        <div class="text-red-600">Failed: {contactsResult.failed}</div>
                    </div>
                    {#if contactsResult.errors.length > 0}
                        <div class="text-xs text-red-500 max-h-20 overflow-y-auto space-y-1 border-t pt-2 mt-2">
                             {#each contactsResult.errors as err}
                                <div>• {err}</div>
                             {/each}
                        </div>
                    {/if}
                 </div>
            {/if}
        </Tabs.Content>
        
        <!-- PRODUCTS -->
        <Tabs.Content value="products" class="space-y-4 py-4">
             <div class="border-2 border-dashed rounded-lg p-10 flex flex-col items-center justify-center text-center gap-4 hover:bg-muted/50 transition-colors">
                <div class="p-4 bg-primary/10 rounded-full text-primary">
                    <FileSpreadsheet class="h-8 w-8" />
                </div>
                <div class="space-y-1">
                    <h3 class="font-medium">Upload Products Excel</h3>
                    <p class="text-sm text-muted-foreground">Supports .xlsx files (SKU, Name, Price...)</p>
                </div>
                <input 
                    type="file" 
                    accept=".xlsx" 
                    class="hidden" 
                    bind:this={productFileInput}
                     onchange={(e) => e.currentTarget.files?.[0] && handleUpload('products', e.currentTarget.files[0])}
                />
                 <Button variant="secondary" onclick={() => triggerFile('products')} disabled={uploadingProducts}>
                     {#if uploadingProducts}
                        <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                        Uploading...
                    {:else}
                        <Upload class="mr-2 h-4 w-4" />
                        Select File
                    {/if}
                </Button>
            </div>

            {#if productsResult}
                 <div class="rounded-lg border p-4 bg-muted/20 space-y-2">
                    <div class="flex items-center gap-2 font-medium">
                        {#if productsResult.failed === 0}
                            <CheckCircle2 class="h-4 w-4 text-green-500" />
                        {:else}
                            <AlertCircle class="h-4 w-4 text-yellow-500" />
                        {/if}
                         Import Results
                    </div>
                    <div class="text-sm grid grid-cols-3 gap-4">
                        <div>Total: {productsResult.total}</div>
                        <div class="text-green-600">Success: {productsResult.successful}</div>
                        <div class="text-red-600">Failed: {productsResult.failed}</div>
                    </div>
                    {#if productsResult.errors.length > 0}
                         <div class="text-xs text-red-500 max-h-20 overflow-y-auto space-y-1 border-t pt-2 mt-2">
                             {#each productsResult.errors as err}
                                <div>• {err}</div>
                             {/each}
                        </div>
                    {/if}
                 </div>
            {/if}
        </Tabs.Content>
    </Tabs.Root>

	<div class="flex justify-between pt-8">
        <Button variant="outline" onclick={onPrev}>Back</Button>
		<Button onclick={onFinish}>
             Finish Setup
        </Button>
	</div>
</div>

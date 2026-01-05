<script lang="ts">
	import { Button } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";
	import { Label } from "$lib/components/ui/label";
	import { Textarea } from "$lib/components/ui/textarea";
	import { authState } from "$lib/stores/auth.svelte";
	import { companyService } from "$lib/services/company"; // Need to ensure this exists or use fetch
	import { toast } from "svelte-sonner";
    import { Loader2 } from "lucide-svelte";

	let { onNext } = $props<{ onNext: () => void }>();
	
	let loading = $state(false);
	
	// Pre-fill from authState if available
	let formData = $state({
		name: authState.company?.name || "",
		address: authState.company?.address || "",
		phone: authState.company?.phone || "",
		email: authState.company?.email || "",
		tax_id: authState.company?.tax_id || ""
	});

	async function handleSubmit() {
		loading = true;
		try {
            if (!authState.company?.id) throw new Error("No company ID found");
            
			// Call API to update profile
            // Assuming we added UpdateCompany endpoint or use existing one
            await companyService.update(authState.company.id, formData);
			
            // Update local store store 
            // (Store update usually handled by service or need manual trigger if service doesn't return new object to store)
            
			toast.success("Profile updated");
			onNext();
		} catch (e) {
			console.error(e);
			toast.error("Failed to update profile", { description: e instanceof Error ? e.message : "Unknown error" });
		} finally {
			loading = false;
		}
	}
</script>

<div class="space-y-6 max-w-lg mx-auto">
	<div class="space-y-2 text-center">
		<h2 class="text-xl font-semibold">Company Details</h2>
		<p class="text-sm text-muted-foreground">Tell us a bit about your business.</p>
	</div>

	<div class="grid gap-4">
		<div class="grid gap-2">
			<Label htmlFor="name">Company Name</Label>
			<Input id="name" bind:value={formData.name} placeholder="Acme Corp" />
		</div>
		
		<div class="grid grid-cols-2 gap-4">
			<div class="grid gap-2">
				<Label htmlFor="email">Email</Label>
				<Input id="email" type="email" bind:value={formData.email} placeholder="contact@acme.com" />
			</div>
			<div class="grid gap-2">
				<Label htmlFor="phone">Phone</Label>
				<Input id="phone" bind:value={formData.phone} placeholder="+62..." />
			</div>
		</div>

		<div class="grid gap-2">
			<Label htmlFor="address">Address</Label>
			<Textarea id="address" bind:value={formData.address} placeholder="Jl. Sudirman No. 1..." />
		</div>
        
        <div class="grid gap-2">
			<Label htmlFor="tax_id">Tax ID (NPWP)</Label>
			<Input id="tax_id" bind:value={formData.tax_id} placeholder="00.000.000.0-000.000" />
		</div>
	</div>

	<div class="flex justify-end pt-4">
		<Button onclick={handleSubmit} disabled={loading}>
            {#if loading}
                <Loader2 class="mr-2 h-4 w-4 animate-spin" />
            {/if}
            Save & Continue
        </Button>
	</div>
</div>

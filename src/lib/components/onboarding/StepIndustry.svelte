<script lang="ts">
	import { Button } from "$lib/components/ui/button";
	import { Card } from "$lib/components/ui/card";
	import { Label } from "$lib/components/ui/label";
	import { authState } from "$lib/stores/auth.svelte";
    import { api } from "$lib/api";
	import { toast } from "svelte-sonner";
    import { Loader2, Store, Wrench, Coffee } from "lucide-svelte";

	let { onNext, onPrev } = $props<{ onNext: () => void, onPrev: () => void }>();
	
	let loading = $state(false);
	let selectedIndustry = $state("");

    const industries = [
        { id: "RETAIL", label: "Retail", icon: Store, desc: "Shops, Stores, Warehouses" },
        { id: "SERVICE", label: "Service", icon: Wrench, desc: "Agencies, Consultants, Freelancers" },
        { id: "F&B", label: "Food & Beverage", icon: Coffee, desc: "Cafes, Restaurants, Catering" }
    ];

	async function handleSubmit() {
        if (!selectedIndustry) {
            toast.error("Please select an industry");
            return;
        }

		loading = true;
		try {
            // Call API to complete onboarding configuration
            // Payload: { industry: "RETAIL", seed_data: false }
            const res = await api.post("/onboarding/complete", {
                industry: selectedIndustry,
                seed_data: false // Disabled for now as per plan
            });
            
            // Check if success (api wrapper usually throws on error)
            
            // Force update auth state to reflect 'onboarded = true' locally so we don't get redirected back
             if (authState.company) {
                authState.company.onboarded = true;
                 // Should ideally refresh the whole profile
            }

			toast.success("Configuration saved");
			onNext();
		} catch (e) {
			console.error(e);
			toast.error("Failed to save configuration", { description: e instanceof Error ? e.message : "Unknown error" });
		} finally {
			loading = false;
		}
	}
</script>

<div class="space-y-6 max-w-2xl mx-auto">
	<div class="space-y-2 text-center">
		<h2 class="text-xl font-semibold">Select Industry</h2>
		<p class="text-sm text-muted-foreground">We'll configure the system defaults based on your business type.</p>
	</div>

	<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        {#each industries as ind}
            <button 
                class="flex flex-col items-center justify-center gap-4 p-6 border rounded-lg transition-all hover:border-primary hover:bg-muted/50 text-center
                {selectedIndustry === ind.id ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'bg-card'}"
                onclick={() => selectedIndustry = ind.id}
            >
                <div class="p-3 rounded-full bg-primary/10 text-primary">
                    <ind.icon class="h-8 w-8" />
                </div>
                <div class="space-y-1">
                    <h3 class="font-medium">{ind.label}</h3>
                    <p class="text-xs text-muted-foreground">{ind.desc}</p>
                </div>
            </button>
        {/each}
	</div>

	<div class="flex justify-between pt-8">
        <Button variant="outline" onclick={onPrev} disabled={loading}>Back</Button>
		<Button onclick={handleSubmit} disabled={loading || !selectedIndustry}>
            {#if loading}
                <Loader2 class="mr-2 h-4 w-4 animate-spin" />
            {/if}
            Save & Continue
        </Button>
	</div>
</div>

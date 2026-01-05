<script lang="ts">
	import { Button } from "$lib/components/ui/button";
	import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "$lib/components/ui/card";
	import StepProfile from "$lib/components/onboarding/StepProfile.svelte";
	import StepIndustry from "$lib/components/onboarding/StepIndustry.svelte";
	import StepImport from "$lib/components/onboarding/StepImport.svelte";
	import { authState } from "$lib/stores/auth.svelte";
	import { goto } from "$app/navigation";
	import { Check } from "lucide-svelte";

	let currentStep = $state(0);
	const steps = [
		{ title: "Company Profile", description: "Set up your brand identity" },
		{ title: "Configuration", description: "Select your industry" },
		{ title: "Import Data", description: "Bring your existing data" }
	];

	// Navigation Handlers
	function nextStep() {
		if (currentStep < steps.length - 1) {
			currentStep++;
		}
	}

	function prevStep() {
		if (currentStep > 0) {
			currentStep--;
		}
	}

	function finishOnboarding() {
		// Final redirect or cleanup handled here or in component
		goto("/dashboard");
	}
</script>

<div class="flex min-h-screen items-center justify-center bg-gray-50/50 p-4">
	<Card class="w-full max-w-4xl shadow-lg">
		<CardHeader class="border-b">
			<div class="flex items-center justify-between">
				<div>
					<CardTitle class="text-2xl font-bold">Welcome to Bukuo</CardTitle>
					<CardDescription>Let's get your company set up in a few simple steps.</CardDescription>
				</div>
				<div class="flex items-center gap-2">
					{#each steps as step, i}
						<div class="flex items-center">
							<div class="flex h-8 w-8 items-center justify-center rounded-full border text-sm font-medium 
								{i <= currentStep ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground'}">
								{#if i < currentStep}
									<Check class="h-4 w-4" />
								{:else}
									{i + 1}
								{/if}
							</div>
							{#if i < steps.length - 1}
								<div class="mx-2 h-[2px] w-8 bg-muted {i < currentStep ? 'bg-primary' : ''}"></div>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		</CardHeader>

		<CardContent class="p-8 min-h-[400px]">
			{#if currentStep === 0}
				<StepProfile onNext={nextStep} />
			{:else if currentStep === 1}
				<StepIndustry onNext={nextStep} onPrev={prevStep} />
			{:else if currentStep === 2}
				<StepImport onFinish={finishOnboarding} onPrev={prevStep} />
			{/if}
		</CardContent>
	</Card>
</div>

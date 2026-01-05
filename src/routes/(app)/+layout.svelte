<script lang="ts">
	import Sidebar from '$lib/components/Sidebar.svelte';
	import Header from '$lib/components/Header.svelte';
	import OnboardingWizard from '$lib/components/OnboardingWizard.svelte';
	import { authState } from '$lib/stores/auth.svelte';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	let { children } = $props();
	let showOnboarding = $state(false);

	onMount(() => {
		if (!authState.token) {
			goto('/login');
			return;
		}

		// Check if onboarding is needed
		if (authState.company && !authState.company.onboarded) {
			showOnboarding = true;
		}
	});
</script>

{#if authState.token}


	<div class="bg-background min-h-screen">
		<Sidebar />
		<div class="flex min-h-screen flex-col lg:pl-[250px]">
			<Header />
			<main class="flex-1 p-4 sm:p-6 lg:p-8">
				{@render children()}
			</main>
		</div>
	</div>

	<OnboardingWizard bind:open={showOnboarding} />
{/if}

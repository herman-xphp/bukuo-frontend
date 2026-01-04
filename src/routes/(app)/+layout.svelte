<script lang="ts">
	import Sidebar from '$lib/components/Sidebar.svelte';
	import Header from '$lib/components/Header.svelte';
	import { authState } from '$lib/stores/auth.svelte';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	let { children } = $props();

	onMount(() => {
		if (!authState.token) {
			goto('/login');
			return;
		}
	});
</script>

{#if authState.token}


	<div class="bg-background min-h-screen">
		<Sidebar />
		<div class="flex min-h-screen flex-col pl-[250px]">
			<Header />
			<main class="flex-1 p-8">
				{@render children()}
			</main>
		</div>
	</div>
{/if}

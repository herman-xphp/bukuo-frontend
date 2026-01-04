<script lang="ts">
	import Sidebar from '$lib/components/Sidebar.svelte';
	import Header from '$lib/components/Header.svelte';
	import { token } from '$lib/stores/auth';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	let { children } = $props();

	onMount(() => {
		if (!$token) {
			goto('/login');
			return;
		}
	});
</script>

{#if $token}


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

<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import '../app.css';
    import { Toaster } from 'svelte-sonner';

	import LockScreen from '$lib/components/LockScreen.svelte';
	import ImpersonationBanner from '$lib/components/ImpersonationBanner.svelte';
	import { lockStore } from '$lib/stores/lock';

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<Toaster position="top-center" richColors />

{#if $lockStore.isLocked}
	<LockScreen />
{/if}

<ImpersonationBanner />

{@render children()}

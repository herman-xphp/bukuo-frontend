<script lang="ts">
	import { token } from '$lib/stores/auth';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';

	onMount(() => {
		if ($token) {
			goto('/dashboard');
		} else {
			goto('/login');
		}
	});
</script>

<div class="landing">
	<!-- Redirecting... -->
</div>

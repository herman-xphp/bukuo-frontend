<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';

	onMount(() => {
		goto('/payroll/employees');
	});
</script>

<div class="flex items-center justify-center h-full">
	<p class="text-muted-foreground">Redirecting to employees...</p>
</div>

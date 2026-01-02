<script lang="ts">
	import { user, token } from '$lib/stores/auth';
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';

	function logout() {
		token.set(null);
		user.set(null);
		goto('/login');
	}
</script>

<header
	class="bg-background border-border sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b px-8"
>
	<div class="flex items-center gap-4 text-sm font-medium">
		{#if $user?.company_name}
			<span class="text-foreground font-bold">{$user.company_name}</span>
			<span class="text-muted-foreground">/</span>
		{/if}
		<span class="text-foreground">{$user?.name || 'User'}</span>
	</div>

	<Button
		variant="ghost"
		size="sm"
		on:click={logout}
		class="text-muted-foreground hover:text-destructive"
	>
		Logout
	</Button>
</header>

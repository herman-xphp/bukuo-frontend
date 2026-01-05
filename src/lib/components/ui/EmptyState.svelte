<script lang="ts">
	import { Button } from "$lib/components/ui/button";
	import type { ComponentType } from "svelte";

	interface Props {
		icon?: ComponentType;
		title: string;
		description?: string;
		actionLabel?: string;
		actionHref?: string;
		onAction?: () => void;
	}

	let { icon: Icon, title, description, actionLabel, actionHref, onAction }: Props = $props();
</script>

<div class="flex flex-col items-center justify-center py-16 px-4 text-center">
	{#if Icon}
		<div class="mb-6 rounded-full bg-muted p-6">
			<Icon class="h-12 w-12 text-muted-foreground" />
		</div>
	{/if}
	
	<h3 class="text-lg font-semibold text-foreground mb-2">{title}</h3>
	
	{#if description}
		<p class="text-sm text-muted-foreground max-w-md mb-6">{description}</p>
	{/if}
	
	{#if actionLabel}
		{#if actionHref}
			<Button href={actionHref}>{actionLabel}</Button>
		{:else if onAction}
			<Button onclick={onAction}>{actionLabel}</Button>
		{/if}
	{/if}
</div>

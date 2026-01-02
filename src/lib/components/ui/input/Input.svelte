<script lang="ts">
	import { cn } from '$lib/utils';

	export let value = '';
	export let type = 'text';
	export let placeholder = '';
	export let required = false;
	export let disabled = false;
	export let id = '';
	export let step: string | undefined = undefined;
	let className: string | undefined | null = undefined;
	export { className as class };
</script>

<input
	{type}
	bind:value
	{placeholder}
	{required}
	{disabled}
	{id}
	{step}
	class={cn(
		'border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
		className
	)}
	on:input
	on:change
	on:blur
/>

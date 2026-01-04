<script lang="ts">
	import { cn } from '$lib/utils';
	import type { HTMLInputAttributes } from 'svelte/elements';

	type $Props = HTMLInputAttributes;

	export let value: HTMLInputAttributes['value'] = '';
	export let type: HTMLInputAttributes['type'] = 'text';
	export let placeholder: HTMLInputAttributes['placeholder'] = '';
	export let required: HTMLInputAttributes['required'] = false;
	export let disabled: HTMLInputAttributes['disabled'] = false;
	export let id: string = '';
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
	{...$$restProps}
	on:input
	on:change
	on:blur
/>

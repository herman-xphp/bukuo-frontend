<script lang="ts">
	import { cn } from '$lib/utils';
	let className: string | undefined | null = undefined;
	export { className as class };
	export let htmlFor = '';
</script>

<label
	for={htmlFor}
	class={cn(
		'text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
		className
	)}
>
	<slot />
</label>

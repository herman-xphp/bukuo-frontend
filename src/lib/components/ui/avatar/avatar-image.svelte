<script lang="ts">
	import { cn } from "$lib/utils";
	import type { HTMLImgAttributes } from "svelte/elements";

	interface $$Props extends HTMLImgAttributes {
		class?: string | undefined | null | any;
	}

	let className: string | undefined | null = undefined;
	export { className as class };
</script>

<img
	class={cn("aspect-square h-full w-full", className as string)}
	{...$$restProps}
/>

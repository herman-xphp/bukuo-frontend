<script lang="ts">
	import { cn } from "$lib/utils";
	import type { HTMLAttributes } from "svelte/elements";

	interface $$Props extends HTMLAttributes<HTMLSpanElement> {
		class?: string | undefined | null | any;
	}

	let className: string | undefined | null = undefined;
	export { className as class };
</script>

<span
	class={cn("relativePath flex h-10 w-10 shrink-0 overflow-hidden rounded-full", className)}
	{...$$restProps}
>
	<slot />
</span>

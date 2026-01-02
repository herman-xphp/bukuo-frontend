<script lang="ts">
	import { cn } from '$lib/utils';
    import type { Snippet } from 'svelte';

    type Props = {
        variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
        size?: 'default' | 'sm' | 'lg' | 'icon';
        type?: 'button' | 'submit' | 'reset';
        disabled?: boolean;
        class?: string | null;
        href?: string;
        onclick?: (e: MouseEvent) => void;
        children?: Snippet;
        [key: string]: any;
    };

	let { 
        variant = 'default', 
        size = 'default', 
        type = 'button', 
        disabled = false, 
        class: className = undefined, 
        href = undefined,
        onclick = undefined,
        children,
        ...rest
    }: Props = $props();

	const variants = {
		default: 'bg-primary text-primary-foreground hover:bg-primary/90',
		destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
		outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
		secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
		ghost: 'hover:bg-accent hover:text-accent-foreground',
		link: 'text-primary underline-offset-4 hover:underline'
	};

	const sizes = {
		default: 'h-10 px-4 py-2',
		sm: 'h-9 rounded-md px-3',
		lg: 'h-11 rounded-md px-8',
		icon: 'h-10 w-10'
	};
</script>

{#if href}
	<a
		{href}
		class={cn(
			'ring-offset-background focus-visible:ring-ring inline-flex items-center justify-center rounded-md text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
			variants[variant],
			sizes[size],
			className
		)}
		{onclick}
        {...rest}
	>
		{@render children?.()}
	</a>
{:else}
	<button
		{type}
		{disabled}
		class={cn(
			'ring-offset-background focus-visible:ring-ring inline-flex items-center justify-center rounded-md text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
			variants[variant],
			sizes[size],
			className
		)}
		{onclick}
        {...rest}
	>
		{@render children?.()}
	</button>
{/if}

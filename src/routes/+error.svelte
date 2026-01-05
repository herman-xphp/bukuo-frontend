<script lang="ts">
	import { page } from '$app/stores';
	import { Button } from '$lib/components/ui/button';
	import { Home, ArrowLeft, RefreshCw, AlertTriangle, FileQuestion, ServerCrash, ShieldX, Sparkles } from 'lucide-svelte';
	import { fade, fly } from 'svelte/transition';

	// Get error details from page store
	const status = $derived($page.status);
	const message = $derived($page.error?.message || 'Something went wrong');

	// Error configurations
	const errorConfigs: Record<number, { icon: any, title: string, description: string, gradient: string }> = {
		404: {
			icon: FileQuestion,
			title: 'Page Not Found',
			description: "The page you're looking for doesn't exist or has been moved.",
			gradient: 'from-violet-600 via-purple-600 to-fuchsia-600'
		},
		403: {
			icon: ShieldX,
			title: 'Access Denied',
			description: "You don't have permission to access this resource.",
			gradient: 'from-orange-600 via-red-600 to-rose-600'
		},
		500: {
			icon: ServerCrash,
			title: 'Server Error',
			description: "Something went wrong on our end. We're working on it!",
			gradient: 'from-red-600 via-rose-600 to-pink-600'
		}
	};

	// Get config for current status or default
	const config = $derived(errorConfigs[status] || {
		icon: AlertTriangle,
		title: `Error ${status}`,
		description: message,
		gradient: 'from-slate-600 via-slate-700 to-slate-800'
	});
</script>

<svelte:head>
	<title>{config.title} | Bukuo</title>
</svelte:head>

<div class="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
	<!-- Animated Gradient Background -->
	<div class="absolute inset-0 bg-gradient-to-br {config.gradient}"></div>
	
	<!-- Animated Circles -->
	<div class="absolute -top-20 -left-20 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
	<div class="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl animate-pulse" style="animation-delay: 1s;"></div>
	<div class="absolute top-1/3 right-1/4 w-64 h-64 bg-white/5 rounded-full blur-2xl animate-pulse" style="animation-delay: 2s;"></div>
	
	<!-- Content -->
	<div class="relative z-10 text-center text-white max-w-lg" in:fade={{ duration: 400 }}>
		<!-- Logo -->
		<div class="flex items-center justify-center gap-2 mb-8" in:fly={{ y: -20, duration: 400 }}>
			<div class="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
				<Sparkles class="w-5 h-5 text-white" />
			</div>
			<span class="text-xl font-bold">Bukuo</span>
		</div>

		<!-- Error Icon -->
		<div 
			class="w-32 h-32 mx-auto mb-8 rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center"
			in:fly={{ y: 20, duration: 400, delay: 100 }}
		>
			<svelte:component this={config.icon} class="w-16 h-16 text-white/80" />
		</div>

		<!-- Error Code -->
		<div class="text-8xl font-black mb-4 text-white/20" in:fly={{ y: 20, duration: 400, delay: 150 }}>
			{status}
		</div>

		<!-- Title & Description -->
		<h1 class="text-3xl sm:text-4xl font-bold mb-4" in:fly={{ y: 20, duration: 400, delay: 200 }}>
			{config.title}
		</h1>
		<p class="text-white/70 text-lg mb-8 max-w-md mx-auto" in:fly={{ y: 20, duration: 400, delay: 250 }}>
			{config.description}
		</p>

		<!-- Action Buttons -->
		<div class="flex flex-col sm:flex-row gap-4 justify-center" in:fly={{ y: 20, duration: 400, delay: 300 }}>
			<Button 
				class="bg-white text-slate-900 hover:bg-white/90 h-12 px-6 text-base font-medium"
				href="/"
			>
				<Home class="mr-2 h-5 w-5" />
				Go Home
			</Button>
			<Button 
				variant="outline"
				class="border-white/30 text-white hover:bg-white/10 h-12 px-6 text-base font-medium bg-transparent"
				onclick={() => history.back()}
			>
				<ArrowLeft class="mr-2 h-5 w-5" />
				Go Back
			</Button>
			{#if status >= 500}
				<Button 
					variant="outline"
					class="border-white/30 text-white hover:bg-white/10 h-12 px-6 text-base font-medium bg-transparent"
					onclick={() => location.reload()}
				>
					<RefreshCw class="mr-2 h-5 w-5" />
					Retry
				</Button>
			{/if}
		</div>
	</div>

	<!-- Footer -->
	<div class="absolute bottom-6 left-0 right-0 text-center text-white/40 text-sm" in:fade={{ duration: 400, delay: 500 }}>
		<p>Need help? <a href="mailto:support@bukuo.id" class="underline hover:text-white/60">Contact Support</a></p>
	</div>
</div>

<style>
	@keyframes pulse {
		0%, 100% { opacity: 0.4; transform: scale(1); }
		50% { opacity: 0.6; transform: scale(1.05); }
	}
	
	.animate-pulse {
		animation: pulse 4s ease-in-out infinite;
	}
</style>

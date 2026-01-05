<script lang="ts">
	import { page } from '$app/stores';
	import { Button } from '$lib/components/ui/button';
	import { Home, ArrowLeft, RefreshCw, FileQuestion, ServerCrash, ShieldAlert } from 'lucide-svelte';

	const status = $derived($page.status);
	const message = $derived($page.error?.message || 'Something went wrong');

	const errorConfigs: Record<number, { icon: any, title: string, description: string }> = {
		404: {
			icon: FileQuestion,
			title: 'Page Not Found',
			description: "The page you're looking for doesn't exist or has been moved."
		},
		403: {
			icon: ShieldAlert,
			title: 'Access Denied',
			description: "You don't have permission to access this resource."
		},
		500: {
			icon: ServerCrash,
			title: 'Server Error',
			description: "Something went wrong on our end. Please try again later."
		}
	};

	const config = $derived(errorConfigs[status] || {
		icon: ServerCrash,
		title: `Error ${status}`,
		description: message
	});
</script>

<svelte:head>
	<title>{config.title} | Bukuo</title>
</svelte:head>

<div class="min-h-screen bg-slate-50 flex items-center justify-center p-6">
	<div class="max-w-md w-full text-center">
		<!-- Icon -->
		<div class="w-20 h-20 mx-auto mb-6 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center">
			<svelte:component this={config.icon} class="w-10 h-10 text-slate-400" strokeWidth={1.5} />
		</div>

		<!-- Error Code -->
		<div class="text-sm font-medium text-slate-400 mb-2">
			Error {status}
		</div>

		<!-- Title -->
		<h1 class="text-2xl font-bold text-slate-900 mb-3">
			{config.title}
		</h1>

		<!-- Description -->
		<p class="text-slate-600 mb-8 leading-relaxed">
			{config.description}
		</p>

		<!-- Actions -->
		<div class="flex flex-col sm:flex-row gap-3 justify-center">
			<Button href="/" class="h-11">
				<Home class="mr-2 h-4 w-4" />
				Back to Home
			</Button>
			<Button variant="outline" onclick={() => history.back()} class="h-11">
				<ArrowLeft class="mr-2 h-4 w-4" />
				Go Back
			</Button>
			{#if status >= 500}
				<Button variant="outline" onclick={() => location.reload()} class="h-11">
					<RefreshCw class="mr-2 h-4 w-4" />
					Retry
				</Button>
			{/if}
		</div>

		<!-- Help Link -->
		<p class="mt-12 text-sm text-slate-400">
			Need help? <a href="mailto:support@bukuo.id" class="text-indigo-600 hover:underline">Contact Support</a>
		</p>
	</div>
</div>

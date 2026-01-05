<script lang="ts">
	import { authService } from '$lib/services/auth';
	import { authState } from '$lib/stores/auth.svelte';
	import { goto } from '$app/navigation';
	import { z } from 'zod';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Loader2, CheckCircle } from 'lucide-svelte';
	import { page } from '$app/stores';

	const isTrial = $page.url.searchParams.get('trial') === 'true';
	const selectedPlan = $page.url.searchParams.get('plan') || 'Starter';

	const registerSchema = z.object({
		companyName: z.string().min(2, { message: 'Company name must be at least 2 characters' }),
		name: z.string().min(2, { message: 'Name must be at least 2 characters' }),
		email: z.string().email({ message: 'Please enter a valid email address' }),
		password: z.string().min(8, { message: 'Password must be at least 8 characters' })
	});

	let formData = $state({ companyName: '', name: '', email: '', password: '' });
	let errors = $state<Record<string, string>>({});
	let loading = $state(false);
	let formError = $state('');

	async function handleRegister(e: Event) {
		e.preventDefault();
		loading = true;
		errors = {};
		formError = '';

		const result = registerSchema.safeParse(formData);
		if (!result.success) {
			const fieldErrors = result.error.format();
			errors = {
				companyName: fieldErrors.companyName?._errors[0] || '',
				name: fieldErrors.name?._errors[0] || '',
				email: fieldErrors.email?._errors[0] || '',
				password: fieldErrors.password?._errors[0] || ''
			};
			loading = false;
			return;
		}

		try {
			const res = await authService.register({
				company_name: formData.companyName,
				name: formData.name,
				email: formData.email,
				password: formData.password,
				plan: selectedPlan,
				is_trial: isTrial
			});

			authState.token = res.token;
			authState.user = res.user;
			authState.company = res.company;
			goto('/dashboard');
		} catch (err: any) {
			formError = err.message || 'Registration failed.';
		} finally {
			loading = false;
		}
	}

	const benefits = [
		'Free 14-day trial included',
		'No credit card required',
		'Cancel anytime'
	];
</script>

<svelte:head>
	<title>Create Account | Bukuo</title>
</svelte:head>

<div class="min-h-screen flex">
	<!-- Left Panel - Brand -->
	<div class="hidden lg:flex lg:w-1/2 bg-slate-900 p-12 flex-col justify-between">
		<div>
			<!-- Logo -->
			<div class="flex items-center gap-3 mb-16">
				<div class="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
					<span class="text-white font-bold text-lg">B</span>
				</div>
				<span class="text-white text-xl font-semibold">Bukuo</span>
			</div>
			
			<!-- Headline -->
			<div class="max-w-md">
				<h1 class="text-4xl font-bold text-white leading-tight mb-4">
					Start managing your finances today
				</h1>
				<p class="text-slate-400 text-lg leading-relaxed mb-8">
					Join thousands of Indonesian businesses that trust Bukuo for their accounting needs.
				</p>

				<!-- Benefits -->
				<ul class="space-y-3">
					{#each benefits as benefit}
						<li class="flex items-center gap-3 text-slate-300">
							<CheckCircle class="h-5 w-5 text-emerald-500" />
							<span>{benefit}</span>
						</li>
					{/each}
				</ul>
			</div>
		</div>
		
		<!-- Stats -->
		<div class="grid grid-cols-3 gap-6 border-t border-slate-800 pt-8">
			<div>
				<p class="text-2xl font-bold text-white">5,000+</p>
				<p class="text-slate-500 text-sm">Active users</p>
			</div>
			<div>
				<p class="text-2xl font-bold text-white">50K+</p>
				<p class="text-slate-500 text-sm">Invoices sent</p>
			</div>
			<div>
				<p class="text-2xl font-bold text-white">99.9%</p>
				<p class="text-slate-500 text-sm">Uptime</p>
			</div>
		</div>
	</div>

	<!-- Right Panel - Form -->
	<div class="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
		<div class="w-full max-w-sm">
			<!-- Mobile Logo -->
			<div class="lg:hidden flex items-center gap-2 mb-8 justify-center">
				<div class="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
					<span class="text-white font-bold">B</span>
				</div>
				<span class="text-xl font-semibold text-slate-900">Bukuo</span>
			</div>

			<div class="mb-8">
				<h2 class="text-2xl font-bold text-slate-900 mb-2">Create your account</h2>
				<p class="text-slate-600">Get started with your free trial</p>
			</div>

			{#if formError}
				<div class="mb-6 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
					{formError}
				</div>
			{/if}

			<form onsubmit={handleRegister} class="space-y-4">
				<div class="space-y-1.5">
					<Label htmlFor="companyName" class="text-sm font-medium text-slate-700">Company Name</Label>
					<Input
						id="companyName"
						placeholder="Acme Inc."
						bind:value={formData.companyName}
						disabled={loading}
						class="h-11"
					/>
					{#if errors.companyName}
						<p class="text-rose-600 text-xs">{errors.companyName}</p>
					{/if}
				</div>

				<div class="space-y-1.5">
					<Label htmlFor="name" class="text-sm font-medium text-slate-700">Full Name</Label>
					<Input 
						id="name" 
						placeholder="John Doe" 
						bind:value={formData.name} 
						disabled={loading}
						class="h-11"
					/>
					{#if errors.name}
						<p class="text-rose-600 text-xs">{errors.name}</p>
					{/if}
				</div>

				<div class="space-y-1.5">
					<Label htmlFor="email" class="text-sm font-medium text-slate-700">Email</Label>
					<Input
						id="email"
						type="email"
						placeholder="you@company.com"
						bind:value={formData.email}
						disabled={loading}
						class="h-11"
					/>
					{#if errors.email}
						<p class="text-rose-600 text-xs">{errors.email}</p>
					{/if}
				</div>

				<div class="space-y-1.5">
					<Label htmlFor="password" class="text-sm font-medium text-slate-700">Password</Label>
					<Input 
						id="password" 
						type="password" 
						placeholder="Min. 8 characters"
						bind:value={formData.password} 
						disabled={loading}
						class="h-11"
					/>
					{#if errors.password}
						<p class="text-rose-600 text-xs">{errors.password}</p>
					{/if}
				</div>

				<Button class="w-full h-11 bg-indigo-600 hover:bg-indigo-700 mt-2" type="submit" disabled={loading}>
					{#if loading}
						<Loader2 class="mr-2 h-4 w-4 animate-spin" />
					{/if}
					Create Account
				</Button>
			</form>

			<p class="mt-6 text-center text-xs text-slate-500">
				By creating an account, you agree to our 
				<a href="/terms" class="underline">Terms</a> and 
				<a href="/privacy" class="underline">Privacy Policy</a>
			</p>

			<p class="mt-6 text-center text-sm text-slate-600">
				Already have an account? 
				<a href="/login" class="text-indigo-600 font-medium hover:underline">Sign in</a>
			</p>
		</div>
	</div>
</div>

<script lang="ts">
	import { authService } from '$lib/services/auth';
	import { authState } from '$lib/stores/auth.svelte';
	import { goto } from '$app/navigation';
	import { z } from 'zod';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Loader2 } from 'lucide-svelte';

	const loginSchema = z.object({
		email: z.string().email({ message: 'Please enter a valid email address' }),
		password: z.string().min(1, { message: 'Password is required' })
	});

	let formData = $state({ email: '', password: '' });
	let errors = $state<Record<string, string>>({});
	let loading = $state(false);
	let formError = $state('');

	async function handleLogin(e: Event) {
		e.preventDefault();
		loading = true;
		errors = {};
		formError = '';

		const result = loginSchema.safeParse(formData);
		if (!result.success) {
			const fieldErrors = result.error.format();
			errors = {
				email: fieldErrors.email?._errors[0] || '',
				password: fieldErrors.password?._errors[0] || ''
			};
			loading = false;
			return;
		}

		try {
			const res = await authService.login(formData);
			authState.token = res.token;
			authState.user = res.user;
			authState.company = res.company;

			if (res.user?.role === 'CASHIER') {
				goto('/pos');
			} else {
				goto('/dashboard');
			}
		} catch (err: any) {
			formError = err.message || 'Login failed. Please check your credentials.';
		} finally {
			loading = false;
		}
	}
</script>

<svelte:head>
	<title>Sign In | Bukuo</title>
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
					Financial accounting made simple
				</h1>
				<p class="text-slate-400 text-lg leading-relaxed">
					Manage invoices, track expenses, and generate reports with confidence.
				</p>
			</div>
		</div>
		
		<!-- Testimonial -->
		<div class="border-t border-slate-800 pt-8">
			<p class="text-slate-300 italic mb-4">
				"Bukuo transformed how we manage our finances. Simple, reliable, professional."
			</p>
			<div class="flex items-center gap-3">
				<div class="w-10 h-10 rounded-full bg-slate-700"></div>
				<div>
					<p class="text-white font-medium text-sm">Andi Wijaya</p>
					<p class="text-slate-500 text-sm">CEO, PT Maju Bersama</p>
				</div>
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
				<h2 class="text-2xl font-bold text-slate-900 mb-2">Welcome back</h2>
				<p class="text-slate-600">Sign in to your account to continue</p>
			</div>

			{#if formError}
				<div class="mb-6 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
					{formError}
				</div>
			{/if}

			<form onsubmit={handleLogin} class="space-y-5">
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
					<div class="flex justify-between items-center">
						<Label htmlFor="password" class="text-sm font-medium text-slate-700">Password</Label>
						<a href="/forgot-password" class="text-sm text-indigo-600 hover:underline">Forgot?</a>
					</div>
					<Input 
						id="password" 
						type="password" 
						placeholder="••••••••"
						bind:value={formData.password} 
						disabled={loading}
						class="h-11"
					/>
					{#if errors.password}
						<p class="text-rose-600 text-xs">{errors.password}</p>
					{/if}
				</div>

				<Button class="w-full h-11 bg-indigo-600 hover:bg-indigo-700" type="submit" disabled={loading}>
					{#if loading}
						<Loader2 class="mr-2 h-4 w-4 animate-spin" />
					{/if}
					Sign In
				</Button>
			</form>

			<p class="mt-8 text-center text-sm text-slate-600">
				Don't have an account? 
				<a href="/register" class="text-indigo-600 font-medium hover:underline">Create one</a>
			</p>
		</div>
	</div>
</div>

<script lang="ts">
	import { authService } from '$lib/services/auth';
	import { authState } from '$lib/stores/auth.svelte';
	import { goto } from '$app/navigation';
	import { z } from 'zod';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Loader2, ArrowRight, BarChart3, Wallet, Shield, Sparkles } from 'lucide-svelte';
	import { fade, fly } from 'svelte/transition';

	const loginSchema = z.object({
		email: z.string().email({ message: 'Please enter a valid email address' }),
		password: z.string().min(1, { message: 'Password is required' })
	});

	let formData = $state({
		email: '',
		password: ''
	});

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

	// Features for the left panel
	const features = [
		{ icon: BarChart3, title: 'Financial Reports', desc: 'Real-time insights at your fingertips' },
		{ icon: Wallet, title: 'Cash Flow Management', desc: 'Track every transaction seamlessly' },
		{ icon: Shield, title: 'Bank-Level Security', desc: 'Your data is safe with us' }
	];
</script>

<svelte:head>
	<title>Login | Bukuo</title>
</svelte:head>

<div class="min-h-screen flex">
	<!-- Left Panel - Brand Showcase (Hidden on Mobile) -->
	<div class="hidden lg:flex lg:w-1/2 xl:w-3/5 relative overflow-hidden">
		<!-- Animated Gradient Background -->
		<div class="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-primary/60"></div>
		
		<!-- Animated Circles -->
		<div class="absolute -top-20 -left-20 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
		<div class="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl animate-pulse" style="animation-delay: 1s;"></div>
		<div class="absolute top-1/2 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-2xl animate-pulse" style="animation-delay: 2s;"></div>
		
		<!-- Content -->
		<div class="relative z-10 flex flex-col justify-center px-12 xl:px-20 text-white">
			<!-- Logo -->
			<div class="mb-12" in:fly={{ y: -20, duration: 600 }}>
				<div class="flex items-center gap-3 mb-2">
					<div class="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
						<Sparkles class="w-7 h-7 text-white" />
					</div>
					<span class="text-3xl font-bold tracking-tight">Bukuo</span>
				</div>
				<p class="text-white/70 text-lg">Financial Accounting Platform</p>
			</div>

			<!-- Main Headline -->
			<div class="mb-12" in:fly={{ y: 20, duration: 600, delay: 100 }}>
				<h1 class="text-4xl xl:text-5xl font-bold leading-tight mb-4">
					Manage Your Business<br/>
					<span class="text-white/80">Finances with Ease</span>
				</h1>
				<p class="text-white/60 text-lg max-w-md">
					Powerful accounting tools designed for modern Indonesian businesses. From invoices to tax reports.
				</p>
			</div>

			<!-- Feature Cards -->
			<div class="space-y-4" in:fly={{ y: 20, duration: 600, delay: 200 }}>
				{#each features as feature, i}
					<div 
						class="flex items-center gap-4 p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 hover:bg-white/15 transition-all duration-300"
						in:fly={{ x: -20, duration: 400, delay: 300 + i * 100 }}
					>
						<div class="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
							<feature.icon class="w-6 h-6" />
						</div>
						<div>
							<h3 class="font-semibold">{feature.title}</h3>
							<p class="text-white/60 text-sm">{feature.desc}</p>
						</div>
					</div>
				{/each}
			</div>
		</div>
	</div>

	<!-- Right Panel - Login Form -->
	<div class="w-full lg:w-1/2 xl:w-2/5 flex items-center justify-center p-6 sm:p-8 lg:p-12 bg-background">
		<div class="w-full max-w-md" in:fade={{ duration: 400 }}>
			<!-- Mobile Logo (shown only on mobile) -->
			<div class="lg:hidden text-center mb-8">
				<div class="flex items-center justify-center gap-2 mb-2">
					<div class="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
						<Sparkles class="w-5 h-5 text-primary-foreground" />
					</div>
					<span class="text-2xl font-bold">Bukuo</span>
				</div>
			</div>

			<!-- Welcome Text -->
			<div class="text-center lg:text-left mb-8">
				<h2 class="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Welcome back</h2>
				<p class="text-muted-foreground">Enter your credentials to access your account</p>
			</div>

			<!-- Error Alert -->
			{#if formError}
				<div 
					class="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2"
					in:fly={{ y: -10, duration: 200 }}
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
						<path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
					</svg>
					{formError}
				</div>
			{/if}

			<!-- Login Form -->
			<form onsubmit={handleLogin} class="space-y-5">
				<div class="space-y-2">
					<Label htmlFor="email" class="text-sm font-medium">Email Address</Label>
					<Input
						id="email"
						type="email"
						placeholder="you@company.com"
						bind:value={formData.email}
						disabled={loading}
						class="h-12 px-4 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20"
					/>
					{#if errors.email}
						<p class="text-destructive text-xs mt-1">{errors.email}</p>
					{/if}
				</div>

				<div class="space-y-2">
					<div class="flex items-center justify-between">
						<Label htmlFor="password" class="text-sm font-medium">Password</Label>
						<a href="/forgot-password" class="text-xs text-primary hover:underline">
							Forgot password?
						</a>
					</div>
					<Input 
						id="password" 
						type="password" 
						placeholder="••••••••"
						bind:value={formData.password} 
						disabled={loading}
						class="h-12 px-4 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20"
					/>
					{#if errors.password}
						<p class="text-destructive text-xs mt-1">{errors.password}</p>
					{/if}
				</div>

				<Button 
					class="w-full h-12 text-base font-medium group relative overflow-hidden" 
					type="submit" 
					disabled={loading}
				>
					{#if loading}
						<Loader2 class="mr-2 h-5 w-5 animate-spin" />
						Signing in...
					{:else}
						Sign In
						<ArrowRight class="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
					{/if}
				</Button>
			</form>

			<!-- Divider -->
			<div class="relative my-8">
				<div class="absolute inset-0 flex items-center">
					<div class="w-full border-t border-border"></div>
				</div>
				<div class="relative flex justify-center text-xs uppercase">
					<span class="bg-background px-2 text-muted-foreground">New to Bukuo?</span>
				</div>
			</div>

			<!-- Sign Up Link -->
			<Button 
				variant="outline" 
				class="w-full h-12 text-base" 
				href="/register"
			>
				Create an account
			</Button>

			<!-- Footer -->
			<p class="text-center text-xs text-muted-foreground mt-8">
				By signing in, you agree to our
				<a href="/terms" class="underline hover:text-foreground">Terms of Service</a>
				and
				<a href="/privacy" class="underline hover:text-foreground">Privacy Policy</a>
			</p>
		</div>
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

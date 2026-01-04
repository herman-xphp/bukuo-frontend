<script lang="ts">
	import { authService } from '$lib/services/auth';
	import { authState } from '$lib/stores/auth.svelte';
	import { goto } from '$app/navigation';
	import { z } from 'zod';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import {
		Card,
		CardContent,
		CardDescription,
		CardFooter,
		CardHeader,
		CardTitle
	} from '$lib/components/ui/card';
	import { Loader2, ShieldCheck, Zap } from 'lucide-svelte';
	import { page } from '$app/stores';

	const isTrial = $page.url.searchParams.get('trial') === 'true';
	const selectedPlan = $page.url.searchParams.get('plan') || 'Starter';

	const registerSchema = z.object({
		companyName: z.string().min(2, { message: 'Company name must be at least 2 characters' }),
		name: z.string().min(2, { message: 'Name must be at least 2 characters' }),
		email: z.string().email({ message: 'Please enter a valid email address' }),
		password: z.string().min(8, { message: 'Password must be at least 8 characters' })
	});

	let formData = $state({
		companyName: '',
		name: '',
		email: '',
		password: ''
	});

	let errors = $state<Record<string, string>>({});
	let loading = $state(false);
	let formError = $state('');

	async function handleRegister(e: Event) {
		e.preventDefault();
		loading = true;
		errors = {};
		formError = '';

		// Validation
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
</script>

<div class="bg-muted/40 flex min-h-screen items-center justify-center p-4">
	<div class="flex w-full max-w-4xl flex-col gap-8 lg:flex-row lg:items-center lg:justify-center">
		<!-- Value Proposition Side (Industry Standard) -->
		<div class="hidden flex-1 space-y-6 lg:block">
			<div class="flex items-center gap-2">
				<div class="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 font-black text-white text-xl">B</div>
				<span class="text-2xl font-black tracking-tight text-slate-900">Bukuo</span>
			</div>
			<h2 class="text-4xl font-black tracking-tight text-slate-900">
				{isTrial ? `Mulai Trial 14 Hari Paket ${selectedPlan}` : 'Gabung dengan Ekosistem Bukuo'}
			</h2>
			<ul class="space-y-4">
				<li class="flex items-center gap-3 text-slate-600 font-medium">
					<ShieldCheck class="h-5 w-5 text-green-500" />
					Data aman terenkripsi AES-256.
				</li>
				<li class="flex items-center gap-3 text-slate-600 font-medium">
					<Zap class="h-5 w-5 text-indigo-500" />
					Setup instan dalam hitungan detik.
				</li>
			</ul>
			{#if isTrial}
				<div class="rounded-2xl bg-indigo-50 p-6 border border-indigo-100">
					<p class="text-sm font-bold text-indigo-900 mb-2">Benefit Trial:</p>
					<p class="text-xs text-indigo-700 leading-relaxed">Akses penuh ke semua fitur {selectedPlan}, support prioritas, dan tidak perlu kartu kredit untuk memulai.</p>
				</div>
			{/if}
		</div>

		<Card class="w-full max-w-sm shadow-2xl border-slate-100">
			<CardHeader class="space-y-1">
				<CardTitle class="text-2xl font-black">{isTrial ? 'Trial Setup' : 'Create Account'}</CardTitle>
				<CardDescription>
					{isTrial ? 'Lengkapi data untuk memulai uji coba gratis Anda.' : 'Enter your information to get started'}
				</CardDescription>
			</CardHeader>
		<CardContent class="grid gap-4">
			{#if formError}
				<div class="bg-destructive/15 text-destructive rounded-md p-3 text-center text-sm">
					{formError}
				</div>
			{/if}

			<form onsubmit={handleRegister} class="grid gap-4">
				<div class="grid gap-2">
					<Label htmlFor="companyName">Company Name</Label>
					<Input
						id="companyName"
						placeholder="Acme Inc."
						bind:value={formData.companyName}
						disabled={loading}
					/>
					{#if errors.companyName}
						<p class="text-destructive text-xs">{errors.companyName}</p>
					{/if}
				</div>

				<div class="grid gap-2">
					<Label htmlFor="name">Full Name</Label>
					<Input id="name" placeholder="John Doe" bind:value={formData.name} disabled={loading} />
					{#if errors.name}
						<p class="text-destructive text-xs">{errors.name}</p>
					{/if}
				</div>

				<div class="grid gap-2">
					<Label htmlFor="email">Email</Label>
					<Input
						id="email"
						type="email"
						placeholder="m@example.com"
						bind:value={formData.email}
						disabled={loading}
					/>
					{#if errors.email}
						<p class="text-destructive text-xs">{errors.email}</p>
					{/if}
				</div>

				<div class="grid gap-2">
					<Label htmlFor="password">Password</Label>
					<Input id="password" type="password" bind:value={formData.password} disabled={loading} />
					{#if errors.password}
						<p class="text-destructive text-xs">{errors.password}</p>
					{/if}
				</div>

				<Button class="w-full" type="submit" disabled={loading}>
					{#if loading}
						<Loader2 class="mr-2 h-4 w-4 animate-spin" />
						Creating account...
					{:else}
						Create Account
					{/if}
				</Button>
			</form>
		</CardContent>
		<CardFooter>
			<p class="text-muted-foreground w-full px-8 text-center text-sm">
				Already have an account? <a
					href="/login?trial={isTrial}&plan={selectedPlan}"
					class="hover:text-primary underline underline-offset-4">Sign in</a
				>
			</p>
		</CardFooter>
	</Card>
</div>
</div>

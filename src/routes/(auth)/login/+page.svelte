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
	import { Loader2 } from 'lucide-svelte';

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

		// Validation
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

			// Redirect based on role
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

<div class="bg-muted/40 flex min-h-screen items-center justify-center p-4">
	<Card class="w-full max-w-sm">
		<CardHeader class="space-y-1">
			<CardTitle class="text-center text-2xl">Login</CardTitle>
			<CardDescription class="text-center">
				Enter your email below to login to your account
			</CardDescription>
		</CardHeader>
		<CardContent class="grid gap-4">
			{#if formError}
				<div class="bg-destructive/15 text-destructive rounded-md p-3 text-center text-sm">
					{formError}
				</div>
			{/if}

			<form onsubmit={handleLogin} class="grid gap-4">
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
						Signing in...
					{:else}
						Sign In
					{/if}
				</Button>
			</form>
		</CardContent>
		<CardFooter>
			<p class="text-muted-foreground w-full px-8 text-center text-sm">
				Don't have an account? <a
					href="/register"
					class="hover:text-primary underline underline-offset-4">Sign up</a
				>
			</p>
		</CardFooter>
	</Card>
</div>

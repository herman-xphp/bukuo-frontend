<script lang="ts">
	import { page } from '$app/stores';
	import { authState } from '$lib/stores/auth.svelte';

	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import { ChevronDown, User as UserIcon, LogOut, Settings, Sun, Moon, Lock, Menu } from 'lucide-svelte';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { uiState } from '$lib/stores/ui.svelte';
	import { Badge } from '$lib/components/ui/badge';

	const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

	// Mobile menu state
	let mobileMenuOpen = $state(false);

	function logout() {
		authState.token = null;
		authState.user = null;
		goto('/login');
	}

	function toggleTheme() {
		uiState.theme = uiState.theme === 'dark' ? 'light' : 'dark';
	}

	function toggleMobileMenu() {
		mobileMenuOpen = !mobileMenuOpen;
		// Dispatch event for Sidebar to listen
		if (typeof window !== 'undefined') {
			window.dispatchEvent(new CustomEvent('toggle-mobile-menu', { detail: mobileMenuOpen }));
		}
	}

    
    // ... existing helpers ...

	function getInitials(name: string) {
		return name
			.split(' ')
			.map((n) => n[0])
			.join('')
			.toUpperCase()
			.slice(0, 2);
	}

	function getProfilePictureUrl(url: string | undefined) {
		if (!url) return null;
		if (url.startsWith('http')) return url;
		return `${API_URL}${url}`;
	}

	function getRoleBadgeVariant(role: string): "default" | "secondary" | "destructive" | "outline" {
		switch (role) {
			case 'OWNER':
				return 'destructive';
			case 'ADMIN':
				return 'default';
			case 'CASHIER':
				return 'outline';
			default:
				return 'secondary';
		}
	}
</script>

<header
	class="bg-[var(--glass-bg)] border-border sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b px-4 sm:px-6 lg:px-8 backdrop-blur-[var(--glass-blur)]"
>
	<div class="flex items-center gap-2 sm:gap-4 text-sm font-medium">
		<!-- Mobile Menu Button -->
		<Button variant="ghost" size="icon" onclick={toggleMobileMenu} class="lg:hidden">
			<Menu size={20} />
		</Button>

		{#if authState.user?.company_name}
			<span class="text-foreground font-bold hidden sm:inline">{authState.user.company_name}</span>
		{/if}
		
		<Button variant="ghost" size="icon" onclick={toggleTheme} class="rounded-full">
			{#if uiState.theme === 'dark'}
				<Sun size={18} class="text-amber-400" />
			{:else}
				<Moon size={18} class="text-slate-700" />
			{/if}
		</Button>
	</div>

	<DropdownMenu.Root>
		<DropdownMenu.Trigger class="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background hover:bg-accent hover:text-accent-foreground h-10 px-2 flex gap-2">
				<!-- Avatar -->
				{#if authState.user?.profile_picture}
					<img 
						src={getProfilePictureUrl(authState.user.profile_picture)} 
						alt={authState.user.name}
						class="h-8 w-8 rounded-full object-cover"
					/>
				{:else}
					<div class="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
						{getInitials(authState.user?.name || 'U')}
					</div>
				{/if}
				<div class="flex flex-col items-start text-left">
					<span class="text-sm font-medium">{authState.user?.name || 'User'}</span>
					<span class="text-xs text-muted-foreground">{authState.user?.email || ''}</span>
				</div>
				<ChevronDown size={16} class="text-muted-foreground" />
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="end" class="w-56">
			<DropdownMenu.Group>
				<DropdownMenu.Label class="flex flex-col gap-1">
					<span>{authState.user?.name}</span>
					<Badge variant={getRoleBadgeVariant(authState.user?.role || '')} class="w-fit text-[10px]">
						{authState.user?.role}
					</Badge>
				</DropdownMenu.Label>
				<DropdownMenu.Separator />
				{#if $page.url.pathname.startsWith('/pos')}
					<DropdownMenu.Item class="cursor-pointer" onclick={() => goto('/pos/lock')}>
						<Lock class="mr-2 h-4 w-4" />
						Lock Screen
					</DropdownMenu.Item>
				{/if}

				{#if !$page.url.pathname.startsWith('/pos')}
					<DropdownMenu.Item class="cursor-pointer" onclick={() => goto('/settings/profile')}>
						<UserIcon class="mr-2 h-4 w-4" />
						Profile
					</DropdownMenu.Item>
					{#if authState.user?.role === 'OWNER' || authState.user?.role === 'ADMIN'}
						<DropdownMenu.Item class="cursor-pointer" onclick={() => goto('/settings/users')}>
							<Settings class="mr-2 h-4 w-4" />
							User Management
						</DropdownMenu.Item>
					{/if}
				{/if}

				<DropdownMenu.Separator />
				<DropdownMenu.Item class="cursor-pointer text-destructive focus:text-destructive" onclick={logout}>
					<LogOut class="mr-2 h-4 w-4" />
					Logout
				</DropdownMenu.Item>
			</DropdownMenu.Group>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
</header>

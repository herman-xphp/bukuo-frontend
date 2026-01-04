<script lang="ts">
	import { user, token } from '$lib/stores/auth';

	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import { ChevronDown, User as UserIcon, LogOut, Settings, Sun, Moon } from 'lucide-svelte'; // Import Sun/Moon
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { theme } from '$lib/stores/ui';
	import { Badge } from '$lib/components/ui/badge';

	const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

	function logout() {
		token.set(null);
		user.set(null);
		goto('/login');
	}

	function toggleTheme() {
		theme.update((t) => (t === 'dark' ? 'light' : 'dark'));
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
	class="bg-[var(--glass-bg)] border-border sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b px-8 backdrop-blur-[var(--glass-blur)]"
>
	<div class="flex items-center gap-4 text-sm font-medium">
		{#if $user?.company_name}
			<span class="text-foreground font-bold">{$user.company_name}</span>
		{/if}
		
		<Button variant="ghost" size="icon" onclick={toggleTheme} class="rounded-full">
			{#if $theme === 'dark'}
				<Sun size={18} class="text-amber-400" />
			{:else}
				<Moon size={18} class="text-slate-700" />
			{/if}
		</Button>
	</div>

	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			<Button variant="ghost" class="flex items-center gap-2 px-2 h-10">
				<!-- Avatar -->
				{#if $user?.profile_picture}
					<img 
						src={getProfilePictureUrl($user.profile_picture)} 
						alt={$user.name}
						class="h-8 w-8 rounded-full object-cover"
					/>
				{:else}
					<div class="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
						{getInitials($user?.name || 'U')}
					</div>
				{/if}
				<div class="flex flex-col items-start text-left">
					<span class="text-sm font-medium">{$user?.name || 'User'}</span>
					<span class="text-xs text-muted-foreground">{$user?.email || ''}</span>
				</div>
				<ChevronDown size={16} class="text-muted-foreground" />
			</Button>
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="end" class="w-56">
			<DropdownMenu.Label class="flex flex-col gap-1">
				<span>{$user?.name}</span>
				<Badge variant={getRoleBadgeVariant($user?.role || '')} class="w-fit text-[10px]">
					{$user?.role}
				</Badge>
			</DropdownMenu.Label>
			<DropdownMenu.Separator />
			<DropdownMenu.Item class="cursor-pointer" onclick={() => goto('/settings/profile')}>
				<UserIcon class="mr-2 h-4 w-4" />
				Profile
			</DropdownMenu.Item>
			{#if $user?.role === 'OWNER' || $user?.role === 'ADMIN'}
				<DropdownMenu.Item class="cursor-pointer" onclick={() => goto('/settings/users')}>
					<Settings class="mr-2 h-4 w-4" />
					User Management
				</DropdownMenu.Item>
			{/if}

			<DropdownMenu.Separator />
			<DropdownMenu.Item class="cursor-pointer text-destructive focus:text-destructive" onclick={logout}>
				<LogOut class="mr-2 h-4 w-4" />
				Logout
			</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
</header>

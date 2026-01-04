<script lang="ts">
	import { authState } from '$lib/stores/auth.svelte';
	import { lockStore } from '$lib/stores/lock'; 
	import { goto } from '$app/navigation';
	import { onMount, onDestroy } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import { ArrowLeft, User, Clock, Terminal, History, Lock, LogOut, LayoutDashboard, Wifi, Cloud, Moon, Bell, Menu, ShieldCheck, ChevronDown } from 'lucide-svelte';
    import SalesLogModal from './SalesLogModal.svelte';
    import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
    import { cn } from '$lib/utils';
    import { Badge } from '$lib/components/ui/badge';
    import { toast } from 'svelte-sonner';

	let { children } = $props();
    
    let currentTime = $state(new Date());
    let interval: ReturnType<typeof setInterval>;
    let showSalesLog = $state(false);
    let isOnline = $state(true);

    function handleLogout() {
        if (confirm('End shift and logout?')) {
            authState.token = null;
            authState.user = null;
            goto('/login');
        }
    }

	onMount(() => {
		if (!authState.token) {
			goto('/login');
		}

        interval = setInterval(() => {
            currentTime = new Date();
        }, 1000);
        
        window.addEventListener('online', () => isOnline = true);
        window.addEventListener('offline', () => isOnline = false);
	});

    onDestroy(() => {
        if (interval) clearInterval(interval);
    });

    const timeFormatter = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
</script>

{#if authState.token}
	<div class="h-screen w-full bg-slate-50 flex flex-col overflow-hidden font-sans">
		<!-- Pro Dark Header -->
		<header class="h-16 bg-slate-900 text-white shadow-xl flex items-center px-4 justify-between shrink-0 z-50 border-b border-slate-800">
            
            <!-- Left: Brand & Terminal Info -->
            <div class="flex items-center gap-5">
                 <Button variant="ghost" size="icon" class="text-slate-400 hover:text-white hover:bg-white/10 rounded-xl" href="/dashboard" title="Exit to Dashboard">
                    <ArrowLeft size={20} />
                </Button>
                
                <div class="flex items-center gap-3">
                    <div class="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <Terminal size={20} class="text-white" />
                    </div>
                    <div class="flex flex-col">
                        <div class="flex items-center gap-2">
                            <span class="font-bold tracking-tight text-lg leading-none">Bukuo POS</span>
                            <Badge variant="outline" class="text-[10px] px-1.5 py-0 h-4 border-slate-600 text-slate-400">v2.0</Badge>
                        </div>
                        <span class="text-xs text-slate-400 font-medium tracking-wide">Terminal #1 • {authState.user?.role || 'Staff'}</span>
                    </div>
                </div>

                <div class="hidden lg:flex h-8 w-px bg-slate-800 mx-2"></div>

                <!-- Navigation Links (Quick Access) -->
                 <div class="hidden lg:flex items-center gap-2">
                    <Button 
                        variant="ghost" 
                        size="sm" 
                        class="text-slate-300 hover:text-white hover:bg-white/5 gap-2 rounded-lg font-medium"
                        onclick={() => showSalesLog = true}
                    >
                        <History size={16} /> Recent Sales
                    </Button>
                 </div>
            </div>

            <!-- Center: Status Widgets -->
             <div class="absolute left-1/2 -translate-x-1/2 hidden md:flex items-center gap-6">
                <!-- Clock Widget -->
                <div class="flex flex-col items-center">
                    <span class="text-2xl font-bold font-mono leading-none tracking-widest tabular-nums text-white drop-shadow-sm">
                        {timeFormatter.format(currentTime)}
                    </span>
                    <span class="text-[10px] uppercase tracking-[0.2em] text-slate-400 mt-1 font-bold">
                        {dateFormatter.format(currentTime)}
                    </span>
                </div>
             </div>

			<!-- Right: System Status & User -->
			<div class="flex items-center gap-4">
                
                <!-- Indicators -->
                <div class="hidden md:flex items-center gap-3 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700/50">
                    <div class="flex items-center gap-1.5" title="Network Status">
                        {#if isOnline}
                            <Wifi size={14} class="text-emerald-400" />
                        {:else}
                             <Wifi size={14} class="text-red-400" />
                        {/if}
                    </div>
                    <div class="h-3 w-px bg-slate-700"></div>
                    <div class="flex items-center gap-1.5" title="Cloud Sync">
                        <Cloud size={14} class="text-blue-400" />
                        <span class="text-[10px] font-bold text-slate-300">Synced</span>
                    </div>
                </div>

                <Button variant="ghost" size="icon" class="text-slate-400 hover:text-white hover:bg-white/10 rounded-full" onclick={() => lockStore.setLocked(true)} title="Lock Screen">
                    <Lock size={18} />
                </Button>

                <div class="h-6 w-px bg-slate-800"></div>

                 <DropdownMenu.Root>
                    <DropdownMenu.Trigger class="flex items-center gap-3 outline-none group cursor-pointer pl-2">
                         <div class="text-right hidden sm:block group-hover:opacity-90 transition-opacity">
                            <p class="font-bold text-sm leading-none text-white">{authState.user?.name || 'Cashier'}</p>
                            <p class="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mt-0.5">Active</p>
                         </div>
                         <div class="h-9 w-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white shadow-lg ring-2 ring-slate-800 group-hover:ring-slate-700 transition-all">
                            <span class="font-bold text-xs">{authState.user?.name?.[0] || 'U'}</span>
                         </div>
                         <ChevronDown size={14} class="text-slate-500 group-hover:text-white transition-colors" />
                    </DropdownMenu.Trigger>
                     <DropdownMenu.Content align="end" class="w-56 mt-2 relative z-[100]">
                        <DropdownMenu.Group>
                            <DropdownMenu.Label class="font-normal">
                                 <div class="flex flex-col space-y-1">
                                    <p class="text-sm font-medium leading-none">{authState.user?.name}</p>
                                    <p class="text-xs leading-none text-muted-foreground">{authState.user?.email || 'N/A'}</p>
                                </div>
                            </DropdownMenu.Label>
                            <DropdownMenu.Separator />
                            <DropdownMenu.Item onclick={() => lockStore.setLocked(true)} class="cursor-pointer gap-2">
                                <Lock size={14} /> Lock Terminal
                            </DropdownMenu.Item>
                            <DropdownMenu.Item onclick={() => showSalesLog = true} class="cursor-pointer gap-2">
                                <History size={14} /> Sales History
                            </DropdownMenu.Item>
                            {#if authState.user?.role !== 'CASHIER'}
                                <DropdownMenu.Item onclick={() => goto('/dashboard')} class="cursor-pointer gap-2">
                                    <LayoutDashboard size={14} /> Dashboard
                                </DropdownMenu.Item>
                            {/if}
                            <DropdownMenu.Separator />
                            <DropdownMenu.Item onclick={handleLogout} class="text-destructive cursor-pointer gap-2">
                                <LogOut size={14} /> End Shift & Logout
                            </DropdownMenu.Item>
                        </DropdownMenu.Group>
                    </DropdownMenu.Content>
                </DropdownMenu.Root>
			</div>
		</header>

		<main class="flex-1 overflow-hidden relative">
			{@render children()}
		</main>
        
        <SalesLogModal bind:open={showSalesLog} />
	</div>
{/if}

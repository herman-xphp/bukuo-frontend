<script lang="ts">
	import { authState } from '$lib/stores/auth.svelte';
	import { lockStore } from '$lib/stores/lock'; // Helper import
	import { goto } from '$app/navigation';
	import { onMount, onDestroy } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import { ArrowLeft, User, Clock, Terminal, History, Lock, LogOut, LayoutDashboard } from 'lucide-svelte';
    import SalesLogModal from './SalesLogModal.svelte';
    import * as DropdownMenu from '$lib/components/ui/dropdown-menu';

	let { children } = $props();
    
    let currentTime = $state(new Date());
    let interval: ReturnType<typeof setInterval>;
    let showSalesLog = $state(false);

    function handleLogout() {
        authState.token = null;
        authState.user = null;
        goto('/login');
    }

	onMount(() => {
		if (!authState.token) {
			goto('/login');
		}

        interval = setInterval(() => {
            currentTime = new Date();
        }, 1000);
	});

    onDestroy(() => {
        if (interval) clearInterval(interval);
    });

    const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeStyle: 'medium' });
</script>

{#if authState.token}
	<div class="h-screen w-full bg-gray-100 flex flex-col overflow-hidden">
		<!-- Indomaret-style Header -->
		<header class="h-14 bg-blue-700 text-white shadow-md flex items-center px-4 justify-between shrink-0 z-50">
            <div class="flex items-center gap-4">
                 <Button variant="ghost" size="sm" class="text-white hover:bg-blue-600 hover:text-white gap-2" href="/dashboard">
                    <ArrowLeft size={16} /> <span class="hidden sm:inline">Exit</span>
                </Button>
                <div class="h-6 w-px bg-blue-500 mx-2"></div>
                <div class="flex flex-col leading-tight">
                    <span class="text-xs text-blue-200 font-medium">Terminal</span>
                    <span class="font-bold tracking-tight">POS-01</span>
                </div>
                
                <Button 
                    variant="ghost" 
                    size="sm" 
                    class="text-white hover:bg-blue-600 hover:text-white gap-2 ml-2"
                    onclick={() => showSalesLog = true}
                >
                    <History size={16} /> <span class="hidden sm:inline">Transactions</span>
                </Button>
            </div>

            <!-- Center Clock -->
             <div class="absolute left-1/2 -translate-x-1/2 hidden md:flex items-center gap-2 bg-blue-800/50 px-4 py-1.5 rounded-full border border-blue-600/50 shadow-inner">
                <Clock size={16} class="text-blue-300" />
                <span class="font-mono font-medium text-sm tracking-wide">
                    {dateFormatter.format(currentTime)}
                </span>
             </div>

			<div class="flex items-center gap-4">
                 <DropdownMenu.Root>
                    <DropdownMenu.Trigger class="flex items-center gap-3 outline-none group cursor-pointer">
                         <div class="text-right hidden sm:block group-hover:opacity-90 transition-opacity">
                            <p class="text-xs text-blue-200">{authState.user?.role || 'Staff'}</p>
                            <p class="font-bold text-sm leading-none truncate max-w-[150px]">{authState.user?.name || 'Unknown'}</p>
                         </div>
                         <div class="bg-blue-600 p-2 rounded-full group-hover:bg-blue-500 transition-colors shadow-sm border border-blue-500/50">
                            <User size={18} />
                         </div>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Content align="end" class="w-56">
                         <DropdownMenu.Label>My Account</DropdownMenu.Label>
                         <DropdownMenu.Separator />
                         <DropdownMenu.Item onclick={() => lockStore.setLocked(true)} class="cursor-pointer">
                            <Lock class="mr-2 h-4 w-4" /> Lock Screen
                         </DropdownMenu.Item>
                         {#if authState.user?.role !== 'CASHIER'}
                             <DropdownMenu.Item onclick={() => goto('/dashboard')} class="cursor-pointer">
                                <LayoutDashboard class="mr-2 h-4 w-4" /> Dashboard
                             </DropdownMenu.Item>
                         {/if}
                         <DropdownMenu.Separator />
                         <DropdownMenu.Item onclick={handleLogout} class="text-destructive cursor-pointer">
                            <LogOut class="mr-2 h-4 w-4" /> Logout
                         </DropdownMenu.Item>
                    </DropdownMenu.Content>
                </DropdownMenu.Root>
			</div>
		</header>
		<main class="flex-1 overflow-hidden p-2 md:p-3 relative">
			{@render children()}
		</main>
        
        <SalesLogModal bind:open={showSalesLog} />
	</div>
{/if}

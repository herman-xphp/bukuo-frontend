<script lang="ts">
	import { authState } from '$lib/stores/auth.svelte';
	import { lockStore } from '$lib/stores/lock';
	import { authService } from '$lib/services/auth';
	import { Button } from '$lib/components/ui/button';
	import { Loader2, Lock, LogOut, Delete } from 'lucide-svelte';
	import { toast } from 'svelte-sonner';
	import { goto } from '$app/navigation';
    import { fade, scale } from 'svelte/transition';
    import { cn } from '$lib/utils';

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

	let pin = $state('');
	let loading = $state(false);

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

	async function handleUnlock() {
		if (pin.length === 0) return;

		loading = true;
		try {
            await authService.unlock(pin);
            lockStore.setLocked(false);
            pin = '';
            toast.success('Welcome back!');
		} catch (err: any) {
			toast.error(err.message || 'Incorrect PIN');
            pin = '';
		} finally {
			loading = false;
		}
	}

    function handleLogout() {
        authState.token = null;
        authState.user = null;
        lockStore.setLocked(false);
        goto('/login');
    }

    function appendNumber(num: number) {
        if (pin.length < 6) pin += num.toString();
    }

    function backspace() {
        pin = pin.slice(0, -1);
    }
    
    function clear() {
        pin = '';
    }
</script>

<div class="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 backdrop-blur-md p-4" transition:fade>
	<div class="w-full max-w-md space-y-8 text-center" transition:scale={{ start: 0.95 }}>
		<div class="flex flex-col items-center gap-4">
            <!-- Avatar -->
            <div class="relative">
                {#if authState.user?.profile_picture}
                    <img 
                        src={getProfilePictureUrl(authState.user.profile_picture)} 
                        alt={authState.user.name}
                        class="h-24 w-24 rounded-full object-cover border-4 border-background shadow-xl"
                    />
                {:else}
                    <div class="flex h-24 w-24 items-center justify-center rounded-full bg-primary text-primary-foreground text-3xl font-bold border-4 border-background shadow-xl">
                        {getInitials(authState.user?.name || 'U')}
                    </div>
                {/if}
                <div class="absolute bottom-0 right-0 bg-background rounded-full p-1 border shadow-sm">
                     <Lock class="w-5 h-5 text-muted-foreground" />
                </div>
            </div>

			<div>
				<h2 class="text-2xl font-bold tracking-tight">{authState.user?.name}</h2>
				<p class="text-sm text-muted-foreground">{authState.user?.role} - POS Locked</p>
			</div>
		</div>

        <div class="max-w-xs mx-auto space-y-8">
            <!-- PIN Display -->
            <div class="flex justify-center gap-3 h-4">
                {#each Array(6) as _, i}
                    <div class={cn("w-3 h-3 rounded-full border transition-all duration-300", 
                        i < pin.length ? "bg-primary border-primary scale-110" : "bg-transparent border-muted-foreground/30"
                    )}></div>
                {/each}
            </div>

            <!-- Numpad -->
            <div class="grid grid-cols-3 gap-4">
                {#each [1, 2, 3, 4, 5, 6, 7, 8, 9] as num}
                    <Button 
                        variant="outline" 
                        class="h-16 w-16 rounded-full text-2xl font-light hover:bg-primary/5 active:scale-95 transition-all" 
                        onclick={() => appendNumber(num)}
                        disabled={loading}
                    >
                        {num}
                    </Button>
                {/each}
                <Button variant="ghost" class="h-16 w-16" onclick={clear} disabled={loading}>C</Button>
                <Button 
                    variant="outline" 
                    class="h-16 w-16 rounded-full text-2xl font-light hover:bg-primary/5 active:scale-95 transition-all" 
                    onclick={() => appendNumber(0)}
                    disabled={loading}
                >
                    0
                </Button>
                <Button variant="ghost" class="h-16 w-16 hover:text-destructive" onclick={backspace} disabled={loading}>
                    <Delete class="w-6 h-6"/>
                </Button>
            </div>

            <div class="pt-4">
                 <Button class="w-full" onclick={handleUnlock} disabled={loading || pin.length < 4}>
                    {#if loading}
                        <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                        Unlocking...
                    {:else}
                        Unlock
                    {/if}
                </Button>

                <button 
                    type="button" 
                    class="text-sm text-muted-foreground hover:text-primary flex items-center justify-center gap-2 w-full mt-6"
                    onclick={handleLogout}
                >
                    <LogOut size={14} />
                    Switch User
                </button>
            </div>
        </div>
	</div>
</div>

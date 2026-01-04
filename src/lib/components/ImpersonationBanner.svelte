<script lang="ts">
    import { authState } from '$lib/stores/auth.svelte';
    import { Button } from '$lib/components/ui/button';
    import { goto } from '$app/navigation';
    import { EyeOff } from 'lucide-svelte';
    import { toast } from 'svelte-sonner';

    async function exitImpersonation() {
        if (!authState.adminToken) return;

        // Restore admin token
        authState.token = authState.adminToken;
        authState.adminToken = null;

        // Reset user state (will successfully reload on navigation)
        // Ideally we would fetch the admin user again, but reloading /admin/users does the job
        // since the token is now the admin token.
        
        toast.success("Exited impersonation mode");
        goto('/admin/users');
    }
</script>

{#if authState.isImpersonating}
    <div class="bg-red-600 text-white px-4 py-2 flex items-center justify-between shadow-md z-50 relative">
        <div class="flex items-center gap-2">
            <EyeOff class="h-4 w-4" />
            <span class="font-medium text-sm">
                You are impersonating <strong>{authState.user?.email}</strong>. 
                Values you see are exactly what they see.
            </span>
        </div>
        <Button 
            variant="secondary" 
            size="sm" 
            onclick={exitImpersonation}
            class="bg-white text-red-600 hover:bg-gray-100 border-none h-8"
        >
            Exit Impersonation
        </Button>
    </div>
{/if}

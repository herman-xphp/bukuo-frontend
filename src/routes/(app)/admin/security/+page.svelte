<script lang="ts">
    import { onMount } from 'svelte';
    import { adminService, type SecurityData } from '$lib/services/admin';
    import { Loader2, RefreshCw } from 'lucide-svelte';
    import { Button } from '$lib/components/ui/button';
    import LockedAccountsTable from '$lib/components/admin/LockedAccountsTable.svelte';
    import AlertLog from '$lib/components/admin/AlertLog.svelte';

    let data = $state<SecurityData | null>(null);
    let loading = $state(true);
    let error = $state('');

    async function loadData() {
        loading = true;
        try {
            data = await adminService.getSecurityData();
            error = '';
        } catch (err: unknown) {
            error = err instanceof Error ? err.message : 'Failed to load security data';
        } finally {
            loading = false;
        }
    }

    onMount(() => {
        loadData();
    });
</script>

<div class="space-y-6">
    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-3xl font-bold tracking-tight text-red-700">Security Center</h1>
            <p class="text-muted-foreground">Monitor threats, manage access, and review security logs.</p>
        </div>
        <Button variant="outline" size="sm" class="gap-2" onclick={loadData} disabled={loading}>
            <RefreshCw size={16} class={loading ? 'animate-spin' : ''} />
            Refresh
        </Button>
    </div>

    {#if loading && !data}
        <div class="flex h-64 items-center justify-center">
            <Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    {:else if error}
        <div class="rounded-md bg-destructive/15 p-4 text-center text-destructive">
            {error}
        </div>
    {:else if data}
        <!-- Locked Accounts (High Priority) -->
        <LockedAccountsTable users={data.locked_accounts} onRefresh={loadData} />

        <!-- Alert Logs -->
        <AlertLog alerts={data.recent_alerts} />
    {/if}
</div>

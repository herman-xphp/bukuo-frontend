<script lang="ts">
    import { adminService } from '$lib/services/admin';
    import type { User } from '$lib/types';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Button } from '$lib/components/ui/button';
    import { Badge } from '$lib/components/ui/badge';
    import { ShieldAlert, Unlock, ZapOff } from 'lucide-svelte';
    import { toast } from 'svelte-sonner';

    type $$Props = {
        users: User[];
        onRefresh: () => void;
    };

    let { users, onRefresh }: $$Props = $props();

    async function handleUnlock(user: User) {
        try {
            await adminService.reactivateUser(user.id);
            toast.success(`Account for ${user.email} unlocked`);
            onRefresh();
        } catch (e) {
            console.error(e);
            toast.error('Failed to unlock account');
        }
    }

    async function handleKillSwitch(user: User) {
        if (!confirm(`Are you sure you want to REVOKE access for ${user.email}? They will be logged out immediately.`)) return;

        try {
            await adminService.revokeUserSession(user.id);
            toast.success(`Session revoked for ${user.email}`);
            onRefresh();
        } catch (e) {
            console.error(e);
            toast.error('Failed to revoke session');
        }
    }
</script>

<Card class="border-red-200">
    <CardHeader>
        <div class="flex items-center justify-between">
            <div class="space-y-1">
                <CardTitle class="flex items-center gap-2 text-red-600">
                    <ShieldAlert class="h-5 w-5" />
                    High Risk: Locked Accounts
                </CardTitle>
                <CardDescription>
                    Users currently locked out due to multiple failed login attempts.
                </CardDescription>
            </div>
            {#if users.length}
                <Badge variant="destructive" class="animate-pulse">
                    {users.length} THREATS DETECTED
                </Badge>
            {/if}
        </div>
    </CardHeader>
    <CardContent>
        {#if users.length > 0}
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Company</TableHead>
                        <TableHead>Failed Attempts</TableHead>
                        <TableHead>Locked Until</TableHead>
                        <TableHead class="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#each users as user}
                        <TableRow>
                            <TableCell class="font-medium">
                                <div class="flex flex-col">
                                    <span>{user.name}</span>
                                    <span class="text-xs text-muted-foreground">{user.email}</span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline">{user.company_name || 'N/A'}</Badge>
                            </TableCell>
                            <TableCell>
                                <div class="flex items-center gap-1 text-red-600 font-bold">
                                    {user.failed_attempts}
                                </div>
                            </TableCell>
                            <TableCell class="text-sm text-muted-foreground">
                                {user.locked_until ? new Date(user.locked_until).toLocaleString() : '-'}
                            </TableCell>
                            <TableCell class="text-right">
                                <div class="flex justify-end gap-2">
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        class="h-8 gap-1 text-green-600 hover:text-green-700 hover:bg-green-50"
                                        onclick={() => handleUnlock(user)}
                                    >
                                        <Unlock size={14} />
                                        Unlock
                                    </Button>
                                    <Button 
                                        variant="destructive" 
                                        size="sm" 
                                        class="h-8 gap-1"
                                        onclick={() => handleKillSwitch(user)}
                                    >
                                        <ZapOff size={14} />
                                        Kill Session
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    {/each}
                </TableBody>
            </Table>
        {:else}
            <div class="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <ShieldAlert class="h-12 w-12 opacity-20 mb-2" />
                <p>No active threats detected.</p>
            </div>
        {/if}
    </CardContent>
</Card>

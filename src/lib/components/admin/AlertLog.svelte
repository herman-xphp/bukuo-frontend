<script lang="ts">
    import type { SecurityAlert } from '$lib/services/admin';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { AlertTriangle, Clock } from 'lucide-svelte';

    type $$Props = {
        alerts: SecurityAlert[];
    };
    
    let { alerts }: $$Props = $props();

    function formatTime(iso: string) {
        return new Date(iso).toLocaleString();
    }
</script>

<Card>
    <CardHeader>
        <div class="flex items-center justify-between">
            <div class="space-y-1">
                <CardTitle class="flex items-center gap-2">
                    <AlertTriangle class="h-5 w-5 text-orange-500" />
                    Security Log Stream
                </CardTitle>
                <CardDescription>
                    Recent failed login attempts and suspicious activities in the last 24 hours.
                </CardDescription>
            </div>
            <div class="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock size={14} />
                <span>Last 24h</span>
            </div>
        </div>
    </CardHeader>
    <CardContent>
        {#if alerts.length > 0}
            <div class="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead class="w-[180px]">Timestamp</TableHead>
                            <TableHead>Event</TableHead>
                            <TableHead>User/Email</TableHead>
                            <TableHead>Source</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {#each alerts as alert}
                            <TableRow>
                                <TableCell class="text-sm text-muted-foreground">
                                    {formatTime(alert.created_at)}
                                </TableCell>
                                <TableCell>
                                    <div class="flex items-center gap-2">
                                        <Badge variant="outline" class="border-orange-200 text-orange-700 bg-orange-50">
                                            {alert.action}
                                        </Badge>
                                        <span class="text-sm truncate max-w-[200px]" title={alert.description}>
                                            {alert.description}
                                        </span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <span class="font-mono text-xs">{alert.user_email || 'Unknown'}</span>
                                </TableCell>
                                <TableCell>
                                    <div class="flex flex-col text-xs">
                                        <span class="font-mono">{alert.ip_address}</span>
                                        <span class="text-muted-foreground truncate max-w-[150px]">{alert.user_agent ? alert.user_agent.slice(0, 20) : '-'}...</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        {/each}
                    </TableBody>
                </Table>
            </div>
        {:else}
             <div class="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <p>No security alerts in the last 24 hours.</p>
            </div>
        {/if}
    </CardContent>
</Card>

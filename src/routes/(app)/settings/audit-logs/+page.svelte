<script lang="ts">
	import { auditService, type AuditLog } from '$lib/services/audit';
	import { onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import {
		Card,
		CardContent,
		CardHeader,
		CardTitle,
		CardDescription
	} from '$lib/components/ui/card';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from '$lib/components/ui/table';
	import { Loader2, Shield, Search, User, Activity, AlertCircle, Check, Trash2, Edit, LogIn, LogOut } from 'lucide-svelte';

	let logs: AuditLog[] = $state([]);
	let loading = $state(true);
	let error = $state('');
	let startDate = $state('');
	let endDate = $state('');
	let page = $state(1);
	let pageSize = $state(20);

	const dateFormatter = new Intl.DateTimeFormat('id-ID', { 
		dateStyle: 'medium', 
		timeStyle: 'short' 
	});

	// Set default date range to last 7 days
	onMount(async () => {
		const now = new Date();
		const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
		
		startDate = weekAgo.toISOString().split('T')[0];
		endDate = now.toISOString().split('T')[0];

		await loadLogs();
	});

	async function loadLogs() {
		loading = true;
		error = '';
		try {
			const res = await auditService.list(page, pageSize);
			const payload = res.data as any;
			logs = Array.isArray(payload?.data) ? payload.data : (Array.isArray(payload) ? payload : []);
		} catch (err: any) {
			console.error('Failed to load audit logs:', err);
			error = err.message || 'Failed to load audit logs';
		} finally {
			loading = false;
		}
	}

	async function filterByDate() {
		if (!startDate || !endDate) {
			error = 'Please select both start and end dates';
			return;
		}
		loading = true;
		error = '';
		try {
			const res = await auditService.getByDateRange(startDate, endDate);
			const payload = res.data as any;
			logs = Array.isArray(payload) ? payload : [];
		} catch (err: any) {
			console.error('Failed to filter logs:', err);
			error = err.message || 'Failed to filter logs';
		} finally {
			loading = false;
		}
	}

	function formatDate(dateStr: string): string {
		try {
			return dateFormatter.format(new Date(dateStr));
		} catch {
			return dateStr;
		}
	}

	function getActionIcon(action: string) {
		switch (action) {
			case 'CREATE': return Check;
			case 'UPDATE': return Edit;
			case 'DELETE': return Trash2;
			case 'LOGIN': return LogIn;
			case 'LOGOUT': return LogOut;
			case 'FAILED_LOGIN': return AlertCircle;
			default: return Activity;
		}
	}

	function getActionColor(action: string): string {
		switch (action) {
			case 'CREATE': return 'text-green-600 bg-green-100 dark:bg-green-900/30';
			case 'UPDATE': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30';
			case 'DELETE': return 'text-red-600 bg-red-100 dark:bg-red-900/30';
			case 'LOGIN': return 'text-purple-600 bg-purple-100 dark:bg-purple-900/30';
			case 'LOGOUT': return 'text-gray-600 bg-gray-100 dark:bg-gray-900/30';
			case 'FAILED_LOGIN': return 'text-orange-600 bg-orange-100 dark:bg-orange-900/30';
			case 'POST': return 'text-teal-600 bg-teal-100 dark:bg-teal-900/30';
			case 'REVERSE': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30';
			default: return 'text-muted-foreground bg-muted';
		}
	}
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight flex items-center gap-2">
				<Shield class="h-8 w-8" />
				Audit Log
			</h2>
			<p class="text-muted-foreground">Monitor user activities and system events (Audit Trail)</p>
		</div>
	</div>

	<!-- Filters -->
	<Card>
		<CardHeader>
			<CardTitle class="text-lg">Filters</CardTitle>
			<CardDescription>Filter audit logs by date range</CardDescription>
		</CardHeader>
		<CardContent>
			<div class="flex flex-wrap items-end gap-4">
				<div class="min-w-[150px]">
					<label for="startDate" class="text-sm font-medium mb-2 block">Start Date</label>
					<input
						id="startDate"
						type="date"
						bind:value={startDate}
						class="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					/>
				</div>
				<div class="min-w-[150px]">
					<label for="endDate" class="text-sm font-medium mb-2 block">End Date</label>
					<input
						id="endDate"
						type="date"
						bind:value={endDate}
						class="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					/>
				</div>
				<Button on:click={filterByDate} disabled={loading}>
					{#if loading}
						<Loader2 class="mr-2 h-4 w-4 animate-spin" />
					{:else}
						<Search class="mr-2 h-4 w-4" />
					{/if}
					Filter
				</Button>
				<Button variant="outline" on:click={loadLogs} disabled={loading}>
					Show All
				</Button>
			</div>
		</CardContent>
	</Card>

	<!-- Logs Table -->
	<Card>
		<CardHeader>
			<CardTitle>Activity Log</CardTitle>
			<CardDescription>
				{logs.length} {logs.length === 1 ? 'entry' : 'entries'} found
			</CardDescription>
		</CardHeader>
		<CardContent>
			{#if loading && logs.length === 0}
				<div class="flex justify-center py-12">
					<Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
				</div>
			{:else if error}
				<div class="bg-destructive/15 text-destructive rounded-md p-4 text-center">
					{error}
				</div>
			{:else if logs.length === 0}
				<div class="text-muted-foreground py-12 text-center flex flex-col items-center gap-2">
					<Activity class="h-12 w-12 opacity-50" />
					<p>No audit logs found.</p>
				</div>
			{:else}
				<div class="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead class="w-[180px]">Timestamp</TableHead>
								<TableHead class="w-[100px]">Action</TableHead>
								<TableHead>User</TableHead>
								<TableHead>Entity</TableHead>
								<TableHead>Description</TableHead>
								<TableHead class="w-[120px]">IP Address</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{#each logs as log}
								{@const ActionIcon = getActionIcon(log.action)}
								<TableRow>
									<TableCell class="font-mono text-sm">
										{formatDate(log.created_at)}
									</TableCell>
									<TableCell>
										<span class="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium {getActionColor(log.action)}">
											<svelte:component this={ActionIcon} class="h-3 w-3" />
											{log.action}
										</span>
									</TableCell>
									<TableCell>
										<div class="flex items-center gap-2">
											<User class="h-4 w-4 text-muted-foreground" />
											<span class="text-sm">{log.user_email || 'System'}</span>
										</div>
									</TableCell>
									<TableCell>
										<span class="text-sm font-medium">{log.entity_type || '-'}</span>
									</TableCell>
									<TableCell>
										<span class="text-sm text-muted-foreground">{log.description || '-'}</span>
									</TableCell>
									<TableCell class="font-mono text-xs text-muted-foreground">
										{log.ip_address || '-'}
									</TableCell>
								</TableRow>
							{/each}
						</TableBody>
					</Table>
				</div>
			{/if}
		</CardContent>
	</Card>
</div>

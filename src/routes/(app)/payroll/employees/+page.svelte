<script lang="ts">
	import { goto } from '$app/navigation';
	import { payrollService, type Employee } from '$lib/services/payroll';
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
	import { Avatar, AvatarFallback, AvatarImage } from "$lib/components/ui/avatar";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
	import { Loader2, Users, Plus, Briefcase, Mail, Phone, MoreHorizontal, Eye, Pencil, Trash2 } from 'lucide-svelte';

	let employees: Employee[] = $state([]);
	let loading = $state(true);
	let error = $state('');
	let page = $state(1);
	let pageSize = $state(20);
	let total = $state(0);

	const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
	const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

	function getInitials(first: string, last: string) {
		return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
	}

	onMount(async () => {
		await loadEmployees();
	});

	async function handleDelete(id: string) {
		if (!confirm('Are you sure you want to delete this employee? This action cannot be undone.')) return;
		
		try {
			// Note: We need to implement deleteEmployee in service first if not exists
			// For now let's assume it exists or we'll add it
			alert('Delete feature coming soon! Backend support required.'); 
		} catch (err: any) {
			alert('Failed to delete: ' + err.message);
		}
	}

	async function loadEmployees() {
		loading = true;
		error = '';
		try {
			const res = await payrollService.listEmployees(page, pageSize);
			employees = Array.isArray(res.data) ? res.data : [];
			total = (res as any).meta?.total || 0;
		} catch (err: any) {
			console.error('Failed to load employees:', err);
			error = err.message || 'Failed to load employees';
			employees = [];
			total = 0;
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

	function getStatusColor(status: string): string {
		switch (status) {
			case 'ACTIVE': return 'text-green-600 bg-green-100 dark:bg-green-900/30';
			case 'PROBATION': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30';
			case 'RESIGNED': return 'text-gray-600 bg-gray-100 dark:bg-gray-900/30';
			case 'TERMINATED': return 'text-red-600 bg-red-100 dark:bg-red-900/30';
			default: return 'text-muted-foreground bg-muted';
		}
	}
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight flex items-center gap-2">
				<Users class="h-8 w-8" />
				Employees
			</h2>
			<p class="text-muted-foreground">Manage your company's employees and payroll</p>
		</div>
		<Button href="/payroll/employees/create">
			<Plus class="mr-2 h-4 w-4" />
			Add Employee
		</Button>
	</div>

	<!-- Stats Cards -->
	<div class="grid grid-cols-1 md:grid-cols-4 gap-4">
		<Card>
			<CardContent class="pt-6">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm text-muted-foreground">Total Employees</p>
						<p class="text-2xl font-bold">{total}</p>
					</div>
					<Users class="h-8 w-8 text-muted-foreground" />
				</div>
			</CardContent>
		</Card>
		<Card>
			<CardContent class="pt-6">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm text-muted-foreground">Active</p>
						<p class="text-2xl font-bold text-green-600">{(employees || []).filter(e => e.status === 'ACTIVE').length}</p>
					</div>
					<Briefcase class="h-8 w-8 text-green-600" />
				</div>
			</CardContent>
		</Card>
		<Card>
			<CardContent class="pt-6">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm text-muted-foreground">Probation</p>
						<p class="text-2xl font-bold text-yellow-600">{(employees || []).filter(e => e.status === 'PROBATION').length}</p>
					</div>
					<Users class="h-8 w-8 text-yellow-600" />
				</div>
			</CardContent>
		</Card>
		<Card>
			<CardContent class="pt-6">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm text-muted-foreground">Total Salary</p>
						<p class="text-2xl font-bold">{currencyFormatter.format(employees.reduce((sum, e) => sum + (parseFloat(String(e.basic_salary)) || 0), 0))}</p>
					</div>
					<Briefcase class="h-8 w-8 text-muted-foreground" />
				</div>
			</CardContent>
		</Card>
	</div>

	<!-- Employees Table -->
	<Card>
		<CardHeader>
			<CardTitle>Employee List</CardTitle>
			<CardDescription>
				{(employees || []).length} of {total} employees shown
			</CardDescription>
		</CardHeader>
		<CardContent>
			{#if loading && (employees || []).length === 0}
				<div class="flex justify-center py-12">
					<Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
				</div>
			{:else if error}
				<div class="bg-destructive/15 text-destructive rounded-md p-4 text-center">
					{error}
				</div>
			{:else if (employees || []).length === 0}
				<div class="text-muted-foreground py-12 text-center flex flex-col items-center gap-2">
					<Users class="h-12 w-12 opacity-50" />
					<p>No employees found. Add your first employee to get started.</p>
				</div>
			{:else}
				<div class="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Name</TableHead>
								<TableHead>Job Title</TableHead>
								<TableHead>Department</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Join Date</TableHead>
								<TableHead class="text-right">Basic Salary</TableHead>
								<TableHead>Contact</TableHead>
								<TableHead class="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{#each employees as emp}
								<TableRow>
									<TableCell>
										<div class="flex items-center gap-3">
											<Avatar>
												<AvatarImage src="" alt="{emp.first_name} {emp.last_name}" />
												<AvatarFallback>{getInitials(emp.first_name, emp.last_name)}</AvatarFallback>
											</Avatar>
											<div class="font-medium">
												<div>{emp.first_name} {emp.last_name}</div>
												<div class="text-xs text-muted-foreground">{emp.email}</div>
											</div>
										</div>
									</TableCell>
									<TableCell>{emp.job_title?.title || '-'}</TableCell>
									<TableCell>{emp.department?.name || '-'}</TableCell>
									<TableCell>
										<span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium {getStatusColor(emp.status)}">
											{emp.status}
										</span>
									</TableCell>
									<TableCell class="font-mono text-sm">{formatDate(emp.join_date)}</TableCell>
									<TableCell class="text-right font-mono">
										{currencyFormatter.format(parseFloat(String(emp.basic_salary)) || 0)}
									</TableCell>
									<TableCell>
										<div class="flex items-center gap-2">
											{#if emp.email}
												<a href="mailto:{emp.email}" title={emp.email}>
													<Mail class="h-4 w-4 text-muted-foreground hover:text-foreground" />
												</a>
											{/if}
											{#if emp.phone}
												<a href="tel:{emp.phone}" title={emp.phone}>
													<Phone class="h-4 w-4 text-muted-foreground hover:text-foreground" />
												</a>
											{/if}
										</div>
									</TableCell>
									<TableCell class="text-right">
										<DropdownMenu.Root>
											<DropdownMenu.Trigger class="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background hover:bg-accent hover:text-accent-foreground h-8 w-8 p-0">
												<span class="sr-only">Open menu</span>
												<MoreHorizontal class="h-4 w-4" />
											</DropdownMenu.Trigger>
											<DropdownMenu.Content align="end">
												<DropdownMenu.Group>
													<DropdownMenu.Label>Actions</DropdownMenu.Label>
													<DropdownMenu.Item onclick={() => goto(`/payroll/employees/${emp.id}`)}>
														<Eye class="mr-2 h-4 w-4" />
														View Details
													</DropdownMenu.Item>
													<DropdownMenu.Item onclick={() => goto(`/payroll/employees/${emp.id}`)}>
														<Pencil class="mr-2 h-4 w-4" />
														Edit
													</DropdownMenu.Item>
													<DropdownMenu.Separator />
													<DropdownMenu.Item class="text-destructive focus:text-destructive" onclick={() => handleDelete(emp.id)}>
														<Trash2 class="mr-2 h-4 w-4" />
														Delete
													</DropdownMenu.Item>
												</DropdownMenu.Group>
											</DropdownMenu.Content>
										</DropdownMenu.Root>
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

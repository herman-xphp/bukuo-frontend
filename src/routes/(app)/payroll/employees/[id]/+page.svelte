<script lang="ts">
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { payrollService, type Employee, type JobTitle, type Department, type CreateEmployeeInput } from '$lib/services/payroll';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
	import { Loader2, ArrowLeft, Save, Plus } from 'lucide-svelte';

	let employeeId = $derived($page.params.id);
	
	let loading = $state(true);
	let saving = $state(false);
	let error = $state('');
	let employee: Employee | null = $state(null);
	let jobTitles: JobTitle[] = $state([]);
let departments: Department[] = $state([]);
		let loadingDepartments = $state(true);
	let loadingTitles = $state(true);

	let formData: CreateEmployeeInput = $state({
		first_name: '',
		last_name: '',
		email: '',
		phone: '',
		join_date: '',
		status: 'ACTIVE',
		job_title_id: '',
		department_id: '',
		basic_salary: 0,
		bank_name: '',
		bank_account: '',
		tax_id: ''
	});

	onMount(async () => {
await Promise.all([loadEmployee(), loadJobTitles(), loadDepartments()]);
	});

	async function loadEmployee() {
		loading = true;
		try {
			const res = await payrollService.getEmployee(employeeId);
			employee = res.data;
			// Populate form with existing data
			formData = {
				first_name: employee.first_name,
				last_name: employee.last_name,
				email: employee.email,
				phone: employee.phone || '',
				join_date: employee.join_date.split('T')[0],
				status: employee.status,
				job_title_id: employee.job_title_id,
				department_id: employee.department?.id || '',
				basic_salary: employee.basic_salary,
				bank_name: employee.bank_name || '',
				bank_account: employee.bank_account || '',
				tax_id: employee.tax_id || ''
			};
		} catch (err: any) {
			console.error('Failed to load employee:', err);
			error = err.message || 'Failed to load employee';
		} finally {
			loading = false;
		}
	}


		async function loadJobTitles() {
				try {
						const res = await payrollService.listJobTitles();
						jobTitles = Array.isArray(res.data) ? res.data : [];
				} catch (err) {
						console.error('Failed to load job titles:', err);
				} finally {
						loadingTitles = false;
				}
		}

		async function loadDepartments() {
				try {
						const res = await payrollService.listDepartments();
						departments = Array.isArray(res.data) ? res.data : [];
				} catch (err) {
						console.error('Failed to load departments:', err);
				} finally {
						loadingDepartments = false;
				}
		}

	async function handleSubmit(e: Event) {
		e.preventDefault();
		saving = true;
		error = '';

		try {
			const payload = {
				...formData,
				basic_salary: Number(formData.basic_salary)
			};
			await payrollService.updateEmployee(employeeId, payload);
			goto('/payroll/employees');
		} catch (err: any) {
			console.error('Failed to update employee:', err);
			error = err.message || 'Failed to update employee';
		} finally {
			saving = false;
		}
	}
</script>

<div class="space-y-6">
	<div class="flex items-center gap-4">
		<Button variant="ghost" size="icon" href="/payroll/employees">
			<ArrowLeft size={20} />
		</Button>
		<div>
			<h2 class="text-3xl font-bold tracking-tight">Edit Employee</h2>
			<p class="text-muted-foreground">Update employee information</p>
		</div>
	</div>

	{#if error}
		<div class="bg-destructive/15 text-destructive rounded-md p-4">
			{error}
		</div>
	{/if}

	{#if loading}
		<div class="flex justify-center py-12">
			<Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
		</div>
	{:else}
		<form onsubmit={handleSubmit} class="space-y-6">
			<Card>
				<CardHeader>
					<CardTitle>Personal Information</CardTitle>
					<CardDescription>Basic details about the employee</CardDescription>
				</CardHeader>
				<CardContent class="grid gap-4 md:grid-cols-2">
					<div class="space-y-2">
						<Label htmlFor="first_name">First Name *</Label>
						<Input id="first_name" bind:value={formData.first_name} required placeholder="John" />
					</div>
					<div class="space-y-2">
						<Label htmlFor="last_name">Last Name *</Label>
						<Input id="last_name" bind:value={formData.last_name} required placeholder="Doe" />
					</div>
					<div class="space-y-2">
						<Label htmlFor="email">Email *</Label>
						<Input id="email" type="email" bind:value={formData.email} required placeholder="john.doe@company.com" />
					</div>
					<div class="space-y-2">
						<Label htmlFor="phone">Phone</Label>
						<Input id="phone" type="tel" bind:value={formData.phone} placeholder="+62 812 3456 7890" />
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Employment Details</CardTitle>
					<CardDescription>Job role and status information</CardDescription>
				</CardHeader>
				<CardContent class="grid gap-4 md:grid-cols-2">
					<div class="space-y-2">
						<Label htmlFor="job_title_id">Job Title *</Label>
						<div class="flex gap-2">
							<select
								id="job_title_id"
								bind:value={formData.job_title_id}
								required
								class="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
							>
								<option value="" disabled>Select a job title</option>
								{#each jobTitles as title}
									<option value={title.id}>{title.title}</option>
								{/each}
							</select>
							<Button variant="outline" size="icon" href="/settings/job-titles" title="Manage Job Titles">
								<Plus size={16} />
							</Button>
						</div>
					</div>
<div class="space-y-2">
<Label htmlFor="department_id">Department</Label>
<div class="flex gap-2">
<select
id="department_id"
bind:value={formData.department_id}
class="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
>
<option value="">None</option>
{#each departments as dept}
<option value={dept.id}>{dept.name}</option>
{/each}
</select>
<Button variant="outline" size="icon" href="/settings/departments" title="Manage Departments">
<Plus size={16} />
</Button>
</div>
</div>
					<div class="space-y-2">
						<Label htmlFor="join_date">Join Date *</Label>
						<Input id="join_date" type="date" bind:value={formData.join_date} required />
					</div>
					<div class="space-y-2">
						<Label htmlFor="status">Status *</Label>
						<select
							id="status"
							bind:value={formData.status}
							class="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
						>
							<option value="ACTIVE">Active</option>
							<option value="PROBATION">Probation</option>
							<option value="RESIGNED">Resigned</option>
							<option value="TERMINATED">Terminated</option>
						</select>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Financial Information</CardTitle>
					<CardDescription>Salary and payment details</CardDescription>
				</CardHeader>
				<CardContent class="grid gap-4 md:grid-cols-2">
					<div class="space-y-2">
						<Label htmlFor="basic_salary">Basic Salary (IDR) *</Label>
						<Input id="basic_salary" type="number" bind:value={formData.basic_salary} required min="0" placeholder="0" />
					</div>
					<div class="space-y-2">
						<Label htmlFor="tax_id">Tax ID (NPWP)</Label>
						<Input id="tax_id" bind:value={formData.tax_id} placeholder="00.000.000.0-000.000" />
					</div>
					<div class="space-y-2">
						<Label htmlFor="bank_name">Bank Name</Label>
						<Input id="bank_name" bind:value={formData.bank_name} placeholder="BCA, Mandiri, etc." />
					</div>
					<div class="space-y-2">
						<Label htmlFor="bank_account">Bank Account Number</Label>
						<Input id="bank_account" bind:value={formData.bank_account} placeholder="1234567890" />
					</div>
				</CardContent>
			</Card>

			<div class="flex justify-end gap-4">
				<Button type="button" variant="outline" href="/payroll/employees">Cancel</Button>
				<Button type="submit" disabled={saving}>
					{#if saving}
						<Loader2 class="mr-2 h-4 w-4 animate-spin" />
						Saving...
					{:else}
						<Save class="mr-2 h-4 w-4" />
						Update Employee
					{/if}
				</Button>
			</div>
		</form>
	{/if}
</div>

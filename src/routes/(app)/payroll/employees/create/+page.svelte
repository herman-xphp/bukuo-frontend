<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
	import { payrollService, type CreateEmployeeInput, type JobTitle, type Department } from '$lib/services/payroll';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { Loader2, ArrowLeft, Save, Plus } from 'lucide-svelte';

	let loading = $state(false);
	let error = $state('');
	let jobTitles: JobTitle[] = $state([]);
let departments: Department[] = $state([]);
		let loadingDepartments = $state(true);
	let loadingTitles = $state(true);

	let formData: CreateEmployeeInput = $state({
		first_name: '',
		last_name: '',
		email: '',
		phone: '',
		join_date: new Date().toISOString().split('T')[0],
		status: 'ACTIVE',
		job_title_id: '',
		department: '',
		basic_salary: 0,
		bank_name: '',
		bank_account: '',
		tax_id: ''
	});

	onMount(async () => {
		try {
			const res = await payrollService.listJobTitles();

const deptRes = await payrollService.listDepartments();
						departments = Array.isArray(deptRes.data) ? deptRes.data : [];
			jobTitles = res.data;
		} catch (err) {
			console.error('Failed to load job titles:', err);
		} finally {
			loadingTitles = false;
		}
	});

	async function handleSubmit(e: Event) {
		e.preventDefault();
		loading = true;
		error = '';

		try {
			// Convert basic_salary to number
			const payload = {
				...formData,
				basic_salary: Number(formData.basic_salary)
			};
			await payrollService.createEmployee(payload);
			goto('/payroll/employees');
		} catch (err: any) {
			console.error('Failed to create employee:', err);
			error = err.message || 'Failed to create employee';
		} finally {
			loading = false;
		}
	}
</script>

<div class="space-y-6">
	<div class="flex items-center gap-4">
		<Button variant="ghost" size="icon" href="/payroll/employees">
			<ArrowLeft size={20} />
		</Button>
		<div>
			<h2 class="text-3xl font-bold tracking-tight">Add Employee</h2>
			<p class="text-muted-foreground">Create a new employee record</p>
		</div>
	</div>

	{#if error}
		<div class="bg-destructive/15 text-destructive rounded-md p-4">
			{error}
		</div>
	{/if}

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
					{#if jobTitles.length === 0 && !loadingTitles}
						<p class="text-xs text-muted-foreground">No job titles found. Please <a href="/settings/job-titles" class="text-primary hover:underline">add one first</a>.</p>
					{/if}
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
			<Button type="submit" disabled={loading}>
				{#if loading}
					<Loader2 class="mr-2 h-4 w-4 animate-spin" />
					Saving...
				{:else}
					<Save class="mr-2 h-4 w-4" />
					Create Employee
				{/if}
			</Button>
		</div>
	</form>
</div>

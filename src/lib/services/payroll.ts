import { client } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import type { ApiResponse } from '$lib/types';

export interface JobTitle {
		id: string;
		company_id: string;
		title: string;
		description?: string;
		created_at: string;
		updated_at: string;
}

export interface Department {
		id: string;
		company_id: string;
		name: string;
		description?: string;
		created_at: string;
		updated_at: string;
}

export interface Employee {
		id: string;
		company_id: string;
		first_name: string;
		last_name: string;
		email: string;
		phone?: string;
		join_date: string;
		resign_date?: string;
		status: 'ACTIVE' | 'PROBATION' | 'RESIGNED' | 'TERMINATED';
		job_title_id: string;
		job_title?: JobTitle;
		department_id?: string;
		department?: Department;
		basic_salary: number;
		bank_name?: string;
		bank_account?: string;
		tax_id?: string;
		components?: EmployeeSalaryComponent[];
		created_at: string;
		updated_at: string;
}

export interface EmployeeSalaryComponent {
		id: string;
		employee_id: string;
		component_id: string;
		amount: number;
		component: {
				name: string;
				type: 'EARNING' | 'DEDUCTION';
		};
}

export interface SalaryComponent {
		id: string;
		company_id: string;
		name: string;
		type: 'EARNING' | 'DEDUCTION';
		is_taxable: boolean;
		created_at: string;
		updated_at: string;
}

export interface PaySlip {
    id: string;
    pay_run_id: string;
    employee_id: string;
    employee_name: string;
    basic_salary: number;
    gross_pay: number;
    deductions: number;
    net_pay: number;
    items?: PaySlipItem[];
}

export interface PaySlipItem {
    id: string;
    pay_slip_id: string;
    component_id?: string;
    name: string;
    type: 'EARNING' | 'DEDUCTION';
    amount: number;
}

export interface PayRun {
    id: string;
    company_id: string;
    period_id: string;
    start_date: string;
    end_date: string;
    payment_date: string;
    status: 'DRAFT' | 'APPROVED' | 'PAID' | 'VOID';
    total_gross: number;
    total_net: number;
    created_at: string;
    updated_at: string;
    slips?: PaySlip[];
}

export interface CreateEmployeeInput {
		first_name: string;
		last_name: string;
		email: string;
		phone?: string;
		join_date: string;
		status: string;
		job_title_id: string;
		department_id?: string;
		basic_salary: number;
		bank_name?: string;
		bank_account?: string;
		tax_id?: string;
}

export interface CreatePayRunInput {
		period_id: string;
		start_date: string;
		end_date: string;
		payment_date: string;
}

export const payrollService = {
		// Employees
		listEmployees: async (page = 1, pageSize = 20) => {
				return client<ApiResponse<{ data: Employee[]; total: number }>>(ENDPOINTS.PAYROLL.EMPLOYEES, {
						params: { page: page.toString(), page_size: pageSize.toString() }
				});
		},
		getEmployee: async (id: string) => {
				return client<ApiResponse<Employee>>(ENDPOINTS.PAYROLL.GET_EMPLOYEE(id));
		},
		createEmployee: async (data: CreateEmployeeInput) => {
				return client<ApiResponse<unknown>>(ENDPOINTS.PAYROLL.CREATE_EMPLOYEE, {
						method: 'POST',
						body: JSON.stringify(data)
				});
		},
		updateEmployee: async (id: string, data: CreateEmployeeInput) => {
				return client<ApiResponse<unknown>>(ENDPOINTS.PAYROLL.UPDATE_EMPLOYEE(id), {
						method: 'PUT',
						body: JSON.stringify(data)
				});
		},

		// Job Titles
		listJobTitles: async () => {
				return client<ApiResponse<JobTitle[]>>(ENDPOINTS.PAYROLL.JOB_TITLES);
		},
		createJobTitle: async (data: { title: string; description?: string }) => {
				return client<ApiResponse<JobTitle>>(ENDPOINTS.PAYROLL.CREATE_JOB_TITLE, {
						method: 'POST',
						body: JSON.stringify(data)
				});
		},
		updateJobTitle: async (id: string, data: { title: string; description?: string }) => {
				return client<ApiResponse<unknown>>(ENDPOINTS.PAYROLL.UPDATE_JOB_TITLE(id), {
						method: 'PUT',
						body: JSON.stringify(data)
				});
		},
		deleteJobTitle: async (id: string) => {
				return client<ApiResponse<unknown>>(ENDPOINTS.PAYROLL.DELETE_JOB_TITLE(id), {
						method: 'DELETE'
				});
		},

		// Departments
		listDepartments: async () => {
				return client<ApiResponse<Department[]>>(ENDPOINTS.PAYROLL.DEPARTMENTS);
		},
		createDepartment: async (data: { name: string; description?: string }) => {
				return client<ApiResponse<Department>>(ENDPOINTS.PAYROLL.CREATE_DEPARTMENT, {
						method: 'POST',
						body: JSON.stringify(data)
				});
		},
		updateDepartment: async (id: string, data: { name: string; description?: string }) => {
				return client<ApiResponse<unknown>>(ENDPOINTS.PAYROLL.UPDATE_DEPARTMENT(id), {
						method: 'PUT',
						body: JSON.stringify(data)
				});
		},
		deleteDepartment: async (id: string) => {
				return client<ApiResponse<unknown>>(ENDPOINTS.PAYROLL.DELETE_DEPARTMENT(id), {
						method: 'DELETE'
				});
		},

		// Pay Runs
		listPayRuns: async (page = 1, pageSize = 20) => {
				return client<ApiResponse<{ data: PayRun[]; total: number }>>(ENDPOINTS.PAYROLL.PAY_RUNS, {
						params: { page: page.toString(), page_size: pageSize.toString() }
				});
		},
		createPayRun: async (data: CreatePayRunInput) => {
				return client<ApiResponse<PayRun>>(ENDPOINTS.PAYROLL.CREATE_PAY_RUN, {
						method: 'POST',
						body: JSON.stringify(data)
				});
		},
		getPayRun: async (id: string) => {
				return client<ApiResponse<PayRun>>(ENDPOINTS.PAYROLL.GET_PAY_RUN(id));
		},
		approvePayRun: async (id: string) => {
				return client<ApiResponse<unknown>>(ENDPOINTS.PAYROLL.APPROVE_PAY_RUN(id), {
						method: 'POST'
				});
		}
};

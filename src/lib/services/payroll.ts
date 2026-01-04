import { client } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import type { ApiResponse } from '$lib/types';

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
	job_title: string;
	department?: string;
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
}

export interface PayRun {
	id: string;
	company_id: string;
	period_id: string;
	start_date: string;
	end_date: string;
	payment_date: string;
	total_gross: number;
	total_net: number;
	status: 'DRAFT' | 'APPROVED' | 'PAID' | 'VOID';
	slips?: PaySlip[];
	journal_id?: string;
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
	component_id: string;
	name: string;
	type: 'EARNING' | 'DEDUCTION';
	amount: number;
}

export interface CreateEmployeeInput {
	first_name: string;
	last_name: string;
	email: string;
	phone?: string;
	join_date: string;
	status: string;
	job_title: string;
	department?: string;
	basic_salary: number;
	bank_name?: string;
	bank_account?: string;
	tax_id?: string;
	components?: { component_id: string; amount: number }[];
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

	// Pay Runs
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

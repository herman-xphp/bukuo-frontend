<script lang="ts">
	import { page } from '$app/stores';
    import { authState } from '$lib/stores/auth.svelte';
	import { LayoutDashboard, FileText, BookOpen, PieChart, Lock, Calendar, Settings, Users as UsersIcon, Package, Warehouse, ShoppingCart, LogOut, ShoppingBag, Receipt, ClipboardList, ArrowLeftRight, ChevronRight, ChevronDown, Monitor, Briefcase, Calculator, ShieldCheck, CreditCard, X } from 'lucide-svelte';
	import { goto } from '$app/navigation';
    import { hasFeature } from '$lib/config/plans';
	import { onMount } from 'svelte';

	import { cn } from '$lib/utils';
    import { slide } from 'svelte/transition';

	// Check if user is CASHIER - they have limited access
	let isCashier = $derived(authState.user?.role === 'CASHIER');

	// Mobile menu state
	let mobileOpen = $state(false);

    // Menu State
    let openGroups = $state({
        purchasing: false,
        inventory: false,
        accounting: false,
        management: false,
        payroll: false,
        admin: false,
        settings: false
    });

    function toggleGroup(group: keyof typeof openGroups) {
        openGroups[group] = !openGroups[group];
    }

	function handleLogout() {
		authState.token = null;
		authState.user = null;
		goto('/login');
	}

	function closeMobileMenu() {
		mobileOpen = false;
	}

    // Helper for active check in group
    function isGroupActive(paths: string[]) {
        return paths.some(p => $page.url.pathname.startsWith(p));
    }

	// Listen for mobile menu toggle from Header
	onMount(() => {
		function handleToggle(e: CustomEvent) {
			mobileOpen = e.detail;
		}
		window.addEventListener('toggle-mobile-menu', handleToggle as EventListener);
		return () => {
			window.removeEventListener('toggle-mobile-menu', handleToggle as EventListener);
		};
	});

    // Auto-open group if active
    $effect(() => {
         if (isGroupActive(['/purchasing'])) openGroups.purchasing = true;
         if (isGroupActive(['/inventory', '/products'])) openGroups.inventory = true;
         if (isGroupActive(['/accounts', '/journals', '/reports', '/closing'])) openGroups.accounting = true;
         if (isGroupActive(['/assets', '/contacts'])) openGroups.management = true;
         if (isGroupActive(['/payroll'])) openGroups.payroll = true;
         if (isGroupActive(['/admin'])) openGroups.admin = true;
         if (isGroupActive(['/settings'])) openGroups.settings = true;
    });

</script>

<!-- Mobile Overlay -->
{#if mobileOpen}
	<div 
		class="fixed inset-0 z-40 bg-black/50 lg:hidden" 
		onclick={closeMobileMenu}
		role="button"
		tabindex="0"
		onkeydown={(e) => e.key === 'Escape' && closeMobileMenu()}
	></div>
{/if}

<!-- Desktop Sidebar (hidden on mobile) -->
<aside
	class="bg-[var(--glass-bg)] border-border fixed top-0 left-0 z-10 hidden lg:flex h-screen w-[250px] flex-col border-r backdrop-blur-[var(--glass-blur)] transition-all duration-300"
>
	<div class="flex h-16 items-center border-b px-6 shrink-0">
		<div class="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center mr-3">
			<span class="text-white font-bold text-lg">B</span>
		</div>
        <span class="text-lg font-bold tracking-tight">Bukuo</span>
	</div>

	<div class="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-1 custom-scrollbar">
		{#if authState.user?.role === 'SUPER_ADMIN'}
			<!-- Super Admin only sees Administration menu -->
			<div class="px-2 py-1 text-[10px] font-bold uppercase text-muted-foreground/70 tracking-wider">Platform</div>
			<a
				href="/admin/dashboard"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname === '/admin/dashboard'
						? 'bg-primary/10 text-primary'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<ShieldCheck size={18} class="text-primary" />
				<span>Platform Stats</span>
			</a>
			<a
				href="/admin/companies"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname.startsWith('/admin/companies')
						? 'bg-primary/10 text-primary'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<Briefcase size={18} />
				<span>Client Management</span>
			</a>
			<a
				href="/admin/users"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname === '/admin/users'
						? 'bg-primary/10 text-primary'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<UsersIcon size={18} />
				<span>All Users</span>
			</a>
			<a
				href="/admin/logs"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname === '/admin/logs'
						? 'bg-primary/10 text-primary'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<ClipboardList size={18} />
				<span>Activity Logs</span>
			</a>
			<a
				href="/admin/security"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname === '/admin/security'
						? 'bg-primary/10 text-primary'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<Lock size={18} />
				<span>Security Center</span>
			</a>
			<a
				href="/admin/health"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname === '/admin/health'
						? 'bg-primary/10 text-primary'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<Monitor size={18} />
				<span>System Health</span>
			</a>
		{:else}
		<!-- POS is always visible for regular users -->
		<a
			href="/pos"
			class={cn(
				'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
				$page.url.pathname.startsWith('/pos')
					? 'bg-primary/10 text-primary'
					: 'text-muted-foreground hover:bg-muted hover:text-foreground'
			)}
		>
			<Monitor size={18} />
			<span>POS Terminal</span>
		</a>

		<!-- Everything below is hidden for CASHIER -->
		{#if !isCashier}
            <div class="space-y-1">
                <a
                    href="/dashboard"
                    class={cn(
                        'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                        $page.url.pathname === '/dashboard'
                            ? 'bg-primary/10 text-primary'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                >
                    <LayoutDashboard size={18} />
                    <span>Dashboard</span>
                </a>

                <a
                    href="/sales"
                    class={cn(
                        'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                        $page.url.pathname.startsWith('/sales')
                            ? 'bg-primary/10 text-primary'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                >
                    <ShoppingCart size={18} />
                    <span>Sales</span>
                </a>

                <!-- Purchasing Group -->
                {#if hasFeature(authState.company?.plan, 'purchasing')}
                <button 
                    onclick={() => toggleGroup('purchasing')}
                    class={cn("flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                        isGroupActive(['/purchasing']) ? "text-foreground" : "text-muted-foreground"
                    )}
                >
                    <div class="flex items-center gap-3">
                        <ShoppingBag size={18} />
                        <span>Purchasing</span>
                    </div>
                    {#if openGroups.purchasing} <ChevronDown size={14} /> {:else} <ChevronRight size={14} /> {/if}
                </button>
                {#if openGroups.purchasing}
                    <div class="ml-4 space-y-1 border-l pl-2" transition:slide={{ duration: 200, axis: 'y' }}>
                         <a href="/purchasing/orders" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/purchasing/orders') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Purchase Orders</span>
                         </a>
                         <a href="/purchasing/invoices" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/purchasing/invoices') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Bills</span>
                         </a>
                    </div>
                {/if}
                {/if}

                <!-- Inventory Group -->
                {#if hasFeature(authState.company?.plan, 'inventory')}
                <button 
                    onclick={() => toggleGroup('inventory')}
                    class={cn("flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                        isGroupActive(['/inventory', '/products']) ? "text-foreground" : "text-muted-foreground"
                    )}
                >
                    <div class="flex items-center gap-3">
                        <Warehouse size={18} />
                        <span>Inventory</span>
                    </div>
                    {#if openGroups.inventory} <ChevronDown size={14} /> {:else} <ChevronRight size={14} /> {/if}
                </button>
                {#if openGroups.inventory}
                    <div class="ml-4 space-y-1 border-l pl-2" transition:slide={{ duration: 200, axis: 'y' }}>
                         <a href="/inventory" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname === '/inventory' ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Overview</span>
                         </a>
                         <a href="/products" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/products') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Products</span>
                         </a>
                         <a href="/inventory/transfers" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/inventory/transfers') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Transfers</span>
                         </a>
                         <a href="/inventory/opnames" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/inventory/opnames') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Stock Opname</span>
                         </a>
                    </div>
                {/if}
                {/if}
                
                <!-- Accounting Group -->
                {#if hasFeature(authState.company?.plan, 'accounting')}
                <button 
                    onclick={() => toggleGroup('accounting')}
                    class={cn("flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                         isGroupActive(['/accounts', '/journals', '/reports', '/closing']) ? "text-foreground" : "text-muted-foreground"
                    )}
                >
                    <div class="flex items-center gap-3">
                        <Calculator size={18} />
                        <span>Accounting</span>
                    </div>
                    {#if openGroups.accounting} <ChevronDown size={14} /> {:else} <ChevronRight size={14} /> {/if}
                </button>
                {#if openGroups.accounting}
                    <div class="ml-4 space-y-1 border-l pl-2" transition:slide={{ duration: 200, axis: 'y' }}>
                         <a href="/accounts" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/accounts') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Chart of Accounts</span>
                         </a>
                         <a href="/journals" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/journals') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Journals</span>
                         </a>
                         
                         <div class="px-2 py-1 text-[10px] font-bold uppercase text-muted-foreground/70 tracking-wider">Reports</div>
                         <a href="/reports/trial-balance" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.includes('/trial-balance') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Trial Balance</span>
                         </a>
                         <a href="/reports/income-statement" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.includes('/income-statement') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Income Statement</span>
                         </a>
                         <a href="/reports/balance-sheet" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.includes('/balance-sheet') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Balance Sheet</span>
                         </a>

                         <div class="px-2 py-1 text-[10px] font-bold uppercase text-muted-foreground/70 tracking-wider mt-2">Tools</div>
                         {#if authState.user?.role !== 'VIEWER'}
                             <a href="/closing" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/closing') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                                <span>Period Closing</span>
                             </a>
                             <a href="/settings/periods" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/settings/periods') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                                <span>Periods Setup</span>
                             </a>
                         {/if}
                    </div>
                {/if}
                {/if}

                <!-- Management Group (HR, Assets, Contacts) -->
                <button 
                    onclick={() => toggleGroup('management')}
                    class={cn("flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                        isGroupActive(['/assets', '/payroll', '/contacts']) ? "text-foreground" : "text-muted-foreground"
                    )}
                >
                    <div class="flex items-center gap-3">
                        <Briefcase size={18} />
                        <span>Management</span>
                    </div>
                    {#if openGroups.management} <ChevronDown size={14} /> {:else} <ChevronRight size={14} /> {/if}
                </button>
                {#if openGroups.management}
                     <div class="ml-4 space-y-1 border-l pl-2" transition:slide={{ duration: 200, axis: 'y' }}>
                         <a href="/contacts" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/contacts') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Contacts</span>
                         </a>
                         {#if hasFeature(authState.company?.plan, 'assets')}
                         <a href="/assets" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/assets') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Fixed Assets</span>
                         </a>
                         {/if}
                    </div>
                {/if}

                <!-- Payroll Group (HR) - Enterprise only -->
                {#if hasFeature(authState.company?.plan, 'payroll')}
                <button 
                    onclick={() => toggleGroup('payroll')}
                    class={cn("flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                        isGroupActive(['/payroll']) ? "text-foreground" : "text-muted-foreground"
                    )}
                >
                    <div class="flex items-center gap-3">
                        <UsersIcon size={18} />
                        <span>Payroll</span>
                    </div>
                    {#if openGroups.payroll} <ChevronDown size={14} /> {:else} <ChevronRight size={14} /> {/if}
                </button>
                {#if openGroups.payroll}
                    <div class="ml-4 space-y-1 border-l pl-2" transition:slide={{ duration: 200, axis: 'y' }}>
                         <a href="/payroll/employees" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/payroll/employees') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Employees</span>
                         </a>
                         <a href="/payroll/runs" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/payroll/runs') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                            <span>Pay Runs</span>
                         </a>
                    </div>
                {/if}
                {/if}

                 <!-- Settings Group -->
                {#if authState.user?.role === 'ADMIN' || authState.user?.role === 'OWNER'}
                    <button 
                        onclick={() => toggleGroup('settings')}
                        class={cn("flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                             isGroupActive(['/settings/users', '/settings/warehouses']) ? "text-foreground" : "text-muted-foreground"
                        )}
                    >
                        <div class="flex items-center gap-3">
                            <Settings size={18} />
                            <span>Settings</span>
                        </div>
                        {#if openGroups.settings} <ChevronDown size={14} /> {:else} <ChevronRight size={14} /> {/if}
                    </button>
                    {#if openGroups.settings}
                        <div class="ml-4 space-y-1 border-l pl-2" transition:slide={{ duration: 200, axis: 'y' }}>
                             <a href="/settings/users" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/settings/users') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                                <span>Users</span>
                             </a>
                             <a href="/settings/warehouses" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/settings/warehouses') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                                <span>Warehouses</span>
                             </a>
                             <a href="/settings/units" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/settings/units') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                                <span>Units</span>
                             </a>
                             <a href="/settings/categories" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/settings/categories') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                                <span>Categories</span>
                             </a>
                             <a href="/settings/job-titles" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/settings/job-titles') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                                <span>Job Titles</span>
                             </a>
                             <a href="/settings/departments" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/settings/departments') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                                <span>Departments</span>
                             </a>
                             <a href="/settings/audit-logs" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/settings/audit-logs') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                                <span>Audit Logs</span>
                             </a>
                             <a href="/settings/taxes" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/settings/taxes') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                                <span>Taxes</span>
                             </a>
                             <a href="/settings/discounts" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/settings/discounts') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                                <span>Discounts</span>
                             </a>
                             <a href="/settings/discounts" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/settings/discounts') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                                <span>Discounts</span>
                             </a>
                             <a href="/settings/billing" class={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", $page.url.pathname.startsWith('/settings/billing') ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")}>
                                <span>Subscription</span>
                             </a>
                        </div>
                    {/if}
                {/if}
            </div>
		{/if}
		{/if}
	</div>

	<!-- Logout button at bottom (Fixed) -->
	<div class="border-t p-3 bg-[var(--glass-bg)] shrink-0">
		<button
			onclick={handleLogout}
			class="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
		>
			<LogOut size={18} />
			<span>Logout</span>
		</button>
	</div>
</aside>

<script lang="ts">
	import { page } from '$app/stores';
    import { authState } from '$lib/stores/auth.svelte';
	import { LayoutDashboard, FileText, BookOpen, PieChart, Lock, Calendar, Settings, Users as UsersIcon, Package, Warehouse, ShoppingCart, LogOut, ShoppingBag, Receipt, ClipboardList, ArrowLeftRight } from 'lucide-svelte';
	import { goto } from '$app/navigation';

	import { cn } from '$lib/utils';

	// Check if user is CASHIER - they have limited access
	// Check if user is CASHIER - they have limited access
	let isCashier = $derived(authState.user?.role === 'CASHIER');

	function handleLogout() {
		authState.token = null;
		authState.user = null;
		goto('/login');
	}
</script>

<aside
	class="bg-[var(--glass-bg)] border-border fixed top-0 left-0 z-10 flex h-screen w-[250px] flex-col border-r p-4 backdrop-blur-[var(--glass-blur)]"
>
	<div class="mb-8 flex items-center gap-2 px-2">
		<div class="bg-primary/10 rounded-lg p-2">
			<span class="text-primary text-xl font-bold">Bukuo</span>
		</div>
	</div>

	<nav class="flex flex-col gap-1 flex-1">
		<!-- POS is always visible -->
		<a
			href="/pos"
			class={cn(
				'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
				$page.url.pathname.startsWith('/pos')
					? 'bg-primary text-primary-foreground shadow-sm'
					: 'text-muted-foreground hover:bg-muted hover:text-foreground'
			)}
		>
			<ShoppingCart size={18} />
			<span>POS</span>
		</a>

		<!-- Everything below is hidden for CASHIER -->
		{#if !isCashier}
			<a
				href="/dashboard"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname === '/dashboard'
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<LayoutDashboard size={18} />
				<span>Dashboard</span>
			</a>

			<a
				href="/accounts"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname.startsWith('/accounts')
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<BookOpen size={18} />
				<span>Accounts</span>
			</a>

			<a
				href="/journals"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname.startsWith('/journals')
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<FileText size={18} />
				<span>Journals</span>
			</a>

			<div class="px-3 py-2 text-xs font-semibold uppercase text-muted-foreground">
				Reports
			</div>

			<a
				href="/reports/trial-balance"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname.includes('/reports/trial-balance')
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<PieChart size={18} />
				<span>Trial Balance</span>
			</a>

			<a
				href="/reports/income-statement"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname.includes('/reports/income-statement')
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<PieChart size={18} />
				<span>Income Statement</span>
			</a>

			<a
				href="/reports/balance-sheet"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname.includes('/reports/balance-sheet')
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<PieChart size={18} />
				<span>Balance Sheet</span>
			</a>

			<div class="px-3 py-2 text-xs font-semibold uppercase text-muted-foreground mt-4">
				Modules
			</div>

			<a
				href="/contacts"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname.startsWith('/contacts')
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<UsersIcon size={18} />
				<span>Contacts</span>
			</a>

			<a
				href="/products"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname.startsWith('/products')
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<Package size={18} />
				<span>Products</span>
			</a>

			<a
				href="/inventory"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname === '/inventory'
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<Warehouse size={18} />
				<span>Inventory</span>
			</a>

			<a
				href="/inventory/opnames"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname.startsWith('/inventory/opnames')
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<ClipboardList size={18} />
				<span>Stock Opname</span>
			</a>

			<a
				href="/inventory/transfers"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname.startsWith('/inventory/transfers')
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<ArrowLeftRight size={18} />
				<span>Transfers</span>
			</a>

			<a
				href="/purchasing/orders"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname.startsWith('/purchasing/orders')
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<ShoppingBag size={18} />
				<span>Purchasing</span>
			</a>

			<a
				href="/purchasing/invoices"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname.startsWith('/purchasing/invoices')
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<Receipt size={18} />
				<span>Bills</span>
			</a>

			<a
				href="/sales"
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					$page.url.pathname.startsWith('/sales')
						? 'bg-primary text-primary-foreground shadow-sm'
						: 'text-muted-foreground hover:bg-muted hover:text-foreground'
				)}
			>
				<ShoppingCart size={18} />
				<span>Sales</span>
			</a>

			<div class="px-3 py-2 text-xs font-semibold uppercase text-muted-foreground mt-4">
				Accounting
			</div>

			{#if authState.user?.role !== 'VIEWER'}
				<a
					href="/closing"
					class={cn(
						'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
						$page.url.pathname.startsWith('/closing')
							? 'bg-primary text-primary-foreground shadow-sm'
							: 'text-muted-foreground hover:bg-muted hover:text-foreground'
					)}
				>
					<Lock size={18} />
					<span>Closing</span>
				</a>

				<a
					href="/settings/periods"
					class={cn(
						'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
						$page.url.pathname.startsWith('/settings/periods')
							? 'bg-primary text-primary-foreground shadow-sm'
							: 'text-muted-foreground hover:bg-muted hover:text-foreground'
					)}
				>
					<Calendar size={18} />
					<span>Periods</span>
				</a>
			{/if}

			{#if authState.user?.role === 'ADMIN' || authState.user?.role === 'OWNER'}
				<a
					href="/settings/users"
					class={cn(
						'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
						$page.url.pathname.startsWith('/settings/users')
							? 'bg-primary text-primary-foreground shadow-sm'
							: 'text-muted-foreground hover:bg-muted hover:text-foreground'
					)}
				>
					<UsersIcon size={18} />
					<span>Users</span>
				</a>
			{/if}
		{/if}
	</nav>

	<!-- Logout button at bottom -->
	<div class="border-t pt-4 mt-4">
		<button
			onclick={handleLogout}
			class="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
		>
			<LogOut size={18} />
			<span>Logout</span>
		</button>
	</div>

	<div class="text-muted-foreground px-2 py-2 text-xs">
		<p>© 2024 Bukuo Inc.</p>
	</div>
</aside>

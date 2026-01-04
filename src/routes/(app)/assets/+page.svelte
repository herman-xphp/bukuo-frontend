<script lang="ts">
	import { assetsService, type FixedAsset } from '$lib/services/assets';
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
	import { Loader2, Building2, Plus, TrendingDown, DollarSign, Package } from 'lucide-svelte';

	let assets: FixedAsset[] = $state([]);
	let loading = $state(true);
	let error = $state('');
	let page = $state(1);
	let pageSize = $state(20);
	let total = $state(0);

	const currencyFormatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' });
	const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

	onMount(async () => {
		await loadAssets();
	});

	async function loadAssets() {
		loading = true;
		error = '';
		try {
			const res = await assetsService.list(page, pageSize);
			const payload = res.data as any;
			assets = Array.isArray(payload?.data) ? payload.data : [];
			total = payload?.total || 0;
		} catch (err: any) {
			console.error('Failed to load assets:', err);
			error = err.message || 'Failed to load assets';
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
			case 'DISPOSED': return 'text-gray-600 bg-gray-100 dark:bg-gray-900/30';
			case 'SOLD': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30';
			case 'WRITTEN_OFF': return 'text-red-600 bg-red-100 dark:bg-red-900/30';
			default: return 'text-muted-foreground bg-muted';
		}
	}

	function getMethodLabel(method: string): string {
		switch (method) {
			case 'STRAIGHT_LINE': return 'Straight Line';
			case 'DECLINING_BALANCE': return 'Declining Balance';
			case 'DOUBLE_DECLINING': return 'Double Declining';
			case 'SUM_OF_YEARS': return 'Sum of Years';
			default: return method;
		}
	}

	// Calculate summary statistics
	let totalAcquisitionCost = $derived(assets.reduce((sum, a) => sum + (parseFloat(String(a.acquisition_cost)) || 0), 0));
	let totalAccumulatedDepr = $derived(assets.reduce((sum, a) => sum + (parseFloat(String(a.accumulated_depreciation)) || 0), 0));
	let totalNetBookValue = $derived(assets.reduce((sum, a) => sum + (parseFloat(String(a.net_book_value)) || 0), 0));
	let activeAssets = $derived(assets.filter(a => a.status === 'ACTIVE').length);

	// Calculate depreciation percentage for visualization
	let depreciationPct = $derived(totalAcquisitionCost > 0 ? (totalAccumulatedDepr / totalAcquisitionCost) * 100 : 0);
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-3xl font-bold tracking-tight flex items-center gap-2">
				<Building2 class="h-8 w-8" />
				Fixed Assets Dashboard
			</h2>
			<p class="text-muted-foreground">Manage and track your company's fixed assets and depreciation</p>
		</div>
		<Button>
			<Plus class="mr-2 h-4 w-4" />
			Add Asset
		</Button>
	</div>

	<!-- Summary Cards -->
	<div class="grid grid-cols-1 md:grid-cols-4 gap-4">
		<Card>
			<CardContent class="pt-6">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm text-muted-foreground">Total Assets</p>
						<p class="text-2xl font-bold">{total}</p>
						<p class="text-xs text-muted-foreground">{activeAssets} active</p>
					</div>
					<Package class="h-8 w-8 text-muted-foreground" />
				</div>
			</CardContent>
		</Card>
		<Card>
			<CardContent class="pt-6">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm text-muted-foreground">Acquisition Cost</p>
						<p class="text-2xl font-bold">{currencyFormatter.format(totalAcquisitionCost)}</p>
					</div>
					<DollarSign class="h-8 w-8 text-green-600" />
				</div>
			</CardContent>
		</Card>
		<Card>
			<CardContent class="pt-6">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm text-muted-foreground">Accumulated Depreciation</p>
						<p class="text-2xl font-bold text-red-600">{currencyFormatter.format(totalAccumulatedDepr)}</p>
					</div>
					<TrendingDown class="h-8 w-8 text-red-600" />
				</div>
			</CardContent>
		</Card>
		<Card>
			<CardContent class="pt-6">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm text-muted-foreground">Net Book Value</p>
						<p class="text-2xl font-bold text-blue-600">{currencyFormatter.format(totalNetBookValue)}</p>
					</div>
					<Building2 class="h-8 w-8 text-blue-600" />
				</div>
			</CardContent>
		</Card>
	</div>

	<!-- Depreciation Progress Card -->
	<Card>
		<CardHeader>
			<CardTitle>Overall Depreciation Progress</CardTitle>
			<CardDescription>Total accumulated depreciation as percentage of acquisition cost</CardDescription>
		</CardHeader>
		<CardContent>
			<div class="space-y-4">
				<div class="flex items-center justify-between text-sm">
					<span>Depreciation Progress</span>
					<span class="font-mono font-bold">{depreciationPct.toFixed(1)}%</span>
				</div>
				<div class="w-full bg-muted rounded-full h-4 overflow-hidden">
					<div 
						class="h-full bg-gradient-to-r from-red-500 to-orange-500 transition-all duration-500"
						style="width: {Math.min(depreciationPct, 100)}%"
					></div>
				</div>
				<div class="grid grid-cols-3 gap-4 text-center text-sm">
					<div>
						<p class="text-muted-foreground">Cost</p>
						<p class="font-mono font-medium">{currencyFormatter.format(totalAcquisitionCost)}</p>
					</div>
					<div>
						<p class="text-muted-foreground">Depreciated</p>
						<p class="font-mono font-medium text-red-600">{currencyFormatter.format(totalAccumulatedDepr)}</p>
					</div>
					<div>
						<p class="text-muted-foreground">Remaining</p>
						<p class="font-mono font-medium text-blue-600">{currencyFormatter.format(totalNetBookValue)}</p>
					</div>
				</div>
			</div>
		</CardContent>
	</Card>

	<!-- Assets Table -->
	<Card>
		<CardHeader>
			<CardTitle>Asset Register</CardTitle>
			<CardDescription>
				{assets.length} of {total} assets shown
			</CardDescription>
		</CardHeader>
		<CardContent>
			{#if loading && assets.length === 0}
				<div class="flex justify-center py-12">
					<Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
				</div>
			{:else if error}
				<div class="bg-destructive/15 text-destructive rounded-md p-4 text-center">
					{error}
				</div>
			{:else if assets.length === 0}
				<div class="text-muted-foreground py-12 text-center flex flex-col items-center gap-2">
					<Building2 class="h-12 w-12 opacity-50" />
					<p>No fixed assets found. Add your first asset to get started.</p>
				</div>
			{:else}
				<div class="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Code</TableHead>
								<TableHead>Name</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Method</TableHead>
								<TableHead>Acquisition Date</TableHead>
								<TableHead class="text-right">Acquisition Cost</TableHead>
								<TableHead class="text-right">Accum. Depr.</TableHead>
								<TableHead class="text-right">Net Book Value</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{#each assets as asset}
								{@const nbvPct = parseFloat(String(asset.acquisition_cost)) > 0 
									? (parseFloat(String(asset.net_book_value)) / parseFloat(String(asset.acquisition_cost))) * 100 
									: 100}
								<TableRow>
									<TableCell class="font-mono text-sm">{asset.asset_code}</TableCell>
									<TableCell>
										<div class="font-medium">{asset.name}</div>
										{#if asset.location}
											<div class="text-xs text-muted-foreground">{asset.location}</div>
										{/if}
									</TableCell>
									<TableCell>
										<span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium {getStatusColor(asset.status)}">
											{asset.status}
										</span>
									</TableCell>
									<TableCell class="text-xs">{getMethodLabel(asset.depreciation_method)}</TableCell>
									<TableCell class="font-mono text-sm">{formatDate(asset.acquisition_date)}</TableCell>
									<TableCell class="text-right font-mono">
										{currencyFormatter.format(parseFloat(String(asset.acquisition_cost)) || 0)}
									</TableCell>
									<TableCell class="text-right font-mono text-red-600">
										{currencyFormatter.format(parseFloat(String(asset.accumulated_depreciation)) || 0)}
									</TableCell>
									<TableCell class="text-right">
										<div class="flex flex-col items-end">
											<span class="font-mono font-medium">{currencyFormatter.format(parseFloat(String(asset.net_book_value)) || 0)}</span>
											<div class="w-16 bg-muted rounded-full h-1.5 mt-1">
												<div class="h-full bg-blue-500 rounded-full" style="width: {nbvPct}%"></div>
											</div>
										</div>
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

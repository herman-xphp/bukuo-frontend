<script lang="ts">
	import {
		Card,
		CardHeader,
		CardTitle,
		CardDescription,
		CardContent,
		CardFooter
	} from '$lib/components/ui/card';
	import { Button } from '$lib/components/ui/button';
	import { BarChart3, PieChart, Landmark, TrendingUp } from 'lucide-svelte';
</script>

<div class="space-y-6">
	<div>
		<h2 class="text-3xl font-bold tracking-tight">Financial Reports</h2>
		<p class="text-muted-foreground">View your company's financial health.</p>
	</div>

	<div class="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
		<Card class="transition-shadow hover:shadow-md">
			<CardHeader>
				<BarChart3 class="text-primary mb-2 h-8 w-8" />
				<CardTitle>Trial Balance</CardTitle>
				<CardDescription>All accounts and their balances.</CardDescription>
			</CardHeader>
			<CardFooter>
				<Button variant="outline" class="w-full" href="/reports/trial-balance"
					>View Report</Button
				>
			</CardFooter>
		</Card>

		<Card class="transition-shadow hover:shadow-md">
			<CardHeader>
				<TrendingUp class="text-primary mb-2 h-8 w-8" />
				<CardTitle>Income Statement</CardTitle>
				<CardDescription>Revenue and expenses analysis.</CardDescription>
			</CardHeader>
			<CardFooter>
				<Button variant="outline" class="w-full" href="/reports/income-statement"
					>View Report</Button
				>
			</CardFooter>
		</Card>

		<Card class="transition-shadow hover:shadow-md">
			<CardHeader>
				<Landmark class="text-primary mb-2 h-8 w-8" />
				<CardTitle>Balance Sheet</CardTitle>
				<CardDescription>Assets, liabilities, and equity.</CardDescription>
			</CardHeader>
			<CardFooter>
				<Button variant="outline" class="w-full" href="/reports/balance-sheet"
					>View Report</Button
				>
			</CardFooter>
		</Card>
	</div>
</div>

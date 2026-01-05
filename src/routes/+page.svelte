<svelte:head>
	<title>Bukuo | Akuntansi Modern untuk UMKM Indonesia</title>
	<meta name="description" content="Bukuo adalah platform akuntansi modern untuk UMKM Indonesia. Kelola stok, penjualan, dan laporan keuangan dalam satu tempat dengan standar PSAK." />
	<meta property="og:title" content="Bukuo - Transformasi Akuntansi Digital Anda" />
	<meta property="og:description" content="Dari POS hingga Laporan Keuangan Audit, Bukuo membantu bisnis UMKM naik kelas." />
	<meta property="og:type" content="website" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<script lang="ts">
	import { authState } from '$lib/stores/auth.svelte';
	import { 
		LayoutDashboard, 
		LogIn, 
		ChevronRight, 
		BarChart3, 
		Package, 
		ShoppingBag, 
		ArrowUpRight, 
		CheckCircle2,
		ShieldCheck,
		Zap,
		Users,
		BoxSelect,
		TrendingUp,
		Globe,
		Lock,
		Plus,
		Github,
		Check,
		ArrowRight
	} from 'lucide-svelte';
	
	// Structured Marketing Copy (Easy for Marketing Team to Edit)
	const marketing = {
		hero: {
			badge: 'Beta Version 0.1.0 Ready',
			headline_main: 'Akuntansi Modern untuk Bisnis',
			headline_accent: 'Naik Kelas.',
			subheadline: 'Satu platform untuk kelola keuangan, inventaris, dan pajak. Dirancang khusus untuk UMKM Indonesia yang ingin data akurat secepat klik kasir.',
			trust_label: 'Keamanan Data Terjamin & Backup Otomatis'
		},
		features: {
			preheader: 'Engineered for Reliability',
			headline: 'Ganti kertas dengan otomasi cerdas.',
			description: 'Bukuo tidak hanya mencatat angka. Kami mengotomatisasi jurnal akuntansi dari setiap penjualan, pembelian, dan mutasi stok secara real-time.'
		}
	};
	
	const marketTiers = [
		{
			name: 'Starter',
			price: 'Rp 99rb',
			period: '/bulan',
			target: 'Tier 1: Micro/Small',
			features: ['POS (Kasir)', 'Laporan Sederhana', '1 User Access', 'Master Produk'],
			color: 'border-blue-200 bg-blue-50/50',
			icon: Zap
		},
		{
			name: 'Pro',
			price: 'Rp 249rb',
			period: '/bulan',
			target: 'Tier 2: Operator',
			features: ['Semua fitur Starter', 'Multi-Gudang', 'AP/AR (Utang Piutang)', '3 User Access', 'Sales Cycle (DO/Invoice)'],
			color: 'border-indigo-200 bg-indigo-50/50 relative overflow-hidden',
			icon: Package,
			popular: true
		},
		{
			name: 'Enterprise',
			price: 'Rp 799rb',
			period: '/bulan',
			target: 'Tier 3: Compliant',
			features: ['Semua fitur Pro', 'Fixed Asset Depr.', 'Audit Log', 'Tax Management', 'Unlimited User Access'],
			color: 'border-slate-200 bg-slate-50/50',
			icon: ShieldCheck
		}
	];
</script>

<div class="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 overflow-x-hidden">
	<!-- Navbar -->
	<nav class="sticky top-0 z-50 border-b border-white/10 bg-white/70 backdrop-blur-xl">
		<div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
			<div class="flex items-center gap-2.5">
				<div class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 font-bold text-white shadow-lg shadow-indigo-200/50">
					B
				</div>
				<span class="text-2xl font-extrabold tracking-tight text-slate-900 antialiased">Bukuo</span>
			</div>
			
			<div class="hidden items-center gap-10 md:flex">
				<a href="#features" class="text-sm font-semibold text-slate-500 transition-all hover:text-indigo-600">Features</a>
				<a href="#pricing" class="text-sm font-semibold text-slate-500 transition-all hover:text-indigo-600">Pricing</a>
				<a href="#solutions" class="text-sm font-semibold text-slate-500 transition-all hover:text-indigo-600">Solutions</a>
			</div>
			
			<div class="flex items-center gap-4">
				{#if authState.token}
					<a href="/dashboard" class="group flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md active:scale-95">
						<LayoutDashboard class="h-4 w-4 text-indigo-600" />
						Dashboard
					</a>
				{:else}
					<a href="/login" class="text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors">Login</a>
					<a href="/register" class="flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white shadow-xl shadow-slate-200 transition-all hover:bg-indigo-600 hover:shadow-indigo-100 active:scale-95">
						Get Started
						<ChevronRight class="h-4 w-4" />
					</a>
				{/if}
			</div>
		</div>
	</nav>

	<!-- Hero Section -->
	<section class="relative isolate pt-14 bg-slate-50">
		<!-- Subtle Background Pattern -->
		<div class="absolute inset-0 -z-10 opacity-30" aria-hidden="true">
			<div class="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]"></div>
		</div>

		<div class="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
			<div class="text-center reveal-content">
				<div class="mb-8 flex justify-center reveal-content reveal-delay-1">
					<div class="relative rounded-full px-4 py-1.5 text-xs font-bold leading-6 text-indigo-600 ring-1 ring-indigo-600/10 hover:ring-indigo-600/20 bg-indigo-50/50 backdrop-blur-sm transition-all hover:scale-105">
						{marketing.hero.badge}
						<a href="/changelog" class="ml-2 font-black"><span class="absolute inset-0" aria-hidden="true"></span>Read more <span aria-hidden="true">&rarr;</span></a>
					</div>
				</div>
				<h1 class="text-4xl font-black tracking-tight text-slate-900 sm:text-7xl lg:text-8xl reveal-content reveal-delay-2">
					{marketing.hero.headline_main} <br/>
					<span class="bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent italic decoration-indigo-200/50 underline underline-offset-8 decoration-4">
						{marketing.hero.headline_accent}
					</span>
				</h1>
				<p class="mt-8 text-lg font-medium leading-relaxed text-slate-500 sm:text-xl max-w-2xl mx-auto reveal-content reveal-delay-3">
					{marketing.hero.subheadline}
				</p>
				
				<div class="mt-12 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-4 reveal-content reveal-delay-3">
					<a href="/register?trial=true" class="flex h-16 items-center justify-center gap-3 rounded-2xl bg-indigo-600 px-10 text-lg font-black text-white shadow-2xl shadow-indigo-100 transition-all hover:-translate-y-1 hover:bg-indigo-700 active:scale-95">
						Mulai Trial Gratis
						<ChevronRight class="h-5 w-5" />
					</a>
					<a href="#pricing" class="group flex h-16 items-center justify-center gap-3 rounded-2xl bg-white px-10 text-lg font-black text-slate-900 ring-1 ring-slate-200 transition-all hover:bg-slate-50 hover:ring-slate-300">
						Lihat Paket
						<ArrowRight class="h-4 w-4 transition-transform group-hover:translate-x-1" />
					</a>
				</div>

				<div class="mt-8 flex justify-center items-center gap-2.5 text-sm font-bold text-slate-400">
					<ShieldCheck class="h-4 w-4 text-green-500" />
					<span>{marketing.hero.trust_label}</span>
				</div>
				
				<!-- Animated Application Reveal -->
				<div class="mt-20 relative px-4">
					<div class="relative mx-auto max-w-5xl">
						<div class="rounded-3xl bg-slate-900 p-2 shadow-2xl shadow-indigo-200/50 ring-1 ring-white/10">
							<div class="rounded-2xl bg-slate-950 overflow-hidden aspect-[16/10] sm:aspect-video relative group">
								<!-- Mock Navbar -->
								<div class="h-10 w-full bg-slate-900 border-b border-white/5 flex items-center px-4 justify-between">
									<div class="flex gap-2">
										<div class="h-3 w-3 rounded-full bg-slate-800"></div>
										<div class="h-3 w-3 rounded-full bg-slate-800"></div>
										<div class="h-3 w-3 rounded-full bg-slate-800"></div>
									</div>
									<div class="h-5 w-32 rounded-lg bg-slate-800/50"></div>
									<div class="w-8"></div>
								</div>
								
								<!-- Interactive Dashboard Visual -->
								<div class="p-4 sm:p-8 grid grid-cols-12 gap-6 h-full">
									<div class="col-span-12 sm:col-span-8 flex flex-col gap-6">
										<div class="grid grid-cols-3 gap-4">
											{#each [1, 2, 3] as i}
												<div class="h-24 sm:h-32 rounded-2xl bg-white/5 border border-white/10 p-4 relative overflow-hidden">
													<div class="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
													<div class="h-2 w-12 rounded bg-white/10 mb-3"></div>
													<div class="h-6 w-24 rounded bg-white/20"></div>
													<div class="mt-auto pt-4 border-t border-white/5 flex justify-between">
														<div class="h-1 w-1/2 bg-white/10 rounded"></div>
														<div class="h-1 w-4 bg-indigo-500 rounded"></div>
													</div>
												</div>
											{/each}
										</div>
										<div class="flex-1 rounded-2xl bg-white/5 border border-white/10 p-6 flex flex-col">
											<div class="flex justify-between items-center mb-8">
												<div class="h-4 w-32 rounded bg-white/20"></div>
												<div class="flex gap-2">
													<div class="h-8 w-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30"></div>
													<div class="h-8 w-8 rounded-lg bg-white/5"></div>
												</div>
											</div>
											<div class="flex-1 flex items-end gap-3 px-2">
												{#each [40, 70, 45, 90, 65, 80, 55] as height}
													<div class="flex-1 bg-gradient-to-t from-indigo-500/40 to-indigo-400/10 rounded-t-lg transition-all group-hover:from-indigo-500 group-hover:shadow-[0_0_20px_-5px_rgba(99,102,241,0.5)]" style="height: {height}%"></div>
												{/each}
											</div>
										</div>
									</div>
									<div class="hidden sm:flex col-span-4 flex-col gap-6 font-mono">
										<div class="rounded-2xl bg-indigo-500/5 border border-indigo-500/20 p-5 flex flex-col gap-4">
											<div class="flex items-center gap-2">
												<Lock class="h-3 w-3 text-indigo-400" />
												<div class="h-2 w-20 rounded bg-indigo-400/30"></div>
											</div>
											<div class="space-y-3">
												<div class="h-1.5 w-full bg-white/5 rounded"></div>
												<div class="h-1.5 w-3/4 bg-white/5 rounded"></div>
												<div class="h-1.5 w-1/2 bg-white/5 rounded"></div>
											</div>
											<div class="mt-4 flex items-center justify-between">
												<div class="text-[10px] text-indigo-400 font-bold">AUTOMATION ACTIVE</div>
												<div class="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></div>
											</div>
										</div>
										<div class="flex-1 rounded-2xl bg-white/5 border border-white/10 p-5">
											<div class="h-3 w-20 rounded bg-white/20 mb-6"></div>
											<div class="space-y-4">
												{#each [1,2,3,4,5] as j}
													<div class="flex items-center justify-between pb-3 border-b border-white/5">
														<div class="flex gap-2 items-center">
															<div class="h-6 w-6 rounded bg-white/5"></div>
															<div class="h-1.5 w-16 bg-white/10 rounded"></div>
														</div>
														<div class="h-1.5 w-8 bg-white/5 rounded"></div>
													</div>
												{/each}
											</div>
										</div>
									</div>
								</div>

								<!-- Floating Badge inside Mockup -->
								<div class="absolute bottom-10 right-10 flex items-center gap-4 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-4 shadow-2xl opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
									<div class="h-12 w-12 rounded-xl bg-green-500 flex items-center justify-center shadow-lg shadow-green-500/20">
										<CheckCircle2 class="text-white h-7 w-7" />
									</div>
									<div>
										<div class="text-[10px] font-black text-indigo-300 uppercase letter-wider">System Status</div>
										<div class="text-sm font-bold text-white tracking-tight">Financial Accuracy Verified</div>
									</div>
								</div>
							</div>
						</div>
						
						<!-- Hero Decorative Blob -->
						<div class="absolute -left-12 -bottom-12 -z-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl"></div>
					</div>
				</div>

				<!-- Stats / Social Proof -->
				<div class="mt-28 flex flex-wrap justify-center gap-12 sm:gap-20 border-t border-slate-200/50 pt-20">
					<div class="flex flex-col items-center">
						<div class="p-3 bg-white shadow-xl rounded-2xl mb-4 ring-1 ring-slate-100 group hover:scale-110 transition-transform">
							<Globe class="h-6 w-6 text-indigo-600 transition-colors" />
						</div>
						<span class="text-4xl font-black text-slate-900 tracking-tighter">100%</span>
						<span class="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Cloud Base</span>
					</div>
					<div class="flex flex-col items-center">
						<div class="p-3 bg-white shadow-xl rounded-2xl mb-4 ring-1 ring-slate-100 group hover:scale-110 transition-transform">
							<ShieldCheck class="h-6 w-6 text-indigo-600 transition-colors" />
						</div>
						<span class="text-4xl font-black text-slate-900 tracking-tighter">PSAK</span>
						<span class="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Compliant</span>
					</div>
					<div class="flex flex-col items-center">
						<div class="p-3 bg-white shadow-xl rounded-2xl mb-4 ring-1 ring-slate-100 group hover:scale-110 transition-transform">
							<TrendingUp class="h-6 w-6 text-indigo-600 transition-colors" />
						</div>
						<span class="text-4xl font-black text-slate-900 tracking-tighter">∞</span>
						<span class="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Monthly Flow</span>
					</div>
				</div>

				<!-- Logo Cloud / Social Proof -->
				<div class="mt-24 max-w-5xl mx-auto px-6">
					<p class="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-10">Membantu Pertumbuhan UMKM dari Berbagai Sektor</p>
					<div class="grid grid-cols-2 md:grid-cols-4 gap-8 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-500">
						<div class="flex items-center justify-center gap-2.5 font-black text-slate-900 text-lg">
							<ShoppingBag class="h-6 w-6 text-indigo-600" /> RETAIL
						</div>
						<div class="flex items-center justify-center gap-2.5 font-black text-slate-900 text-lg">
							<Package class="h-6 w-6 text-indigo-600" /> LOGISTIC
						</div>
						<div class="flex items-center justify-center gap-2.5 font-black text-slate-900 text-lg">
							<Users class="h-6 w-6 text-indigo-600" /> SERVICE
						</div>
						<div class="flex items-center justify-center gap-2.5 font-black text-slate-900 text-lg">
							<Zap class="h-6 w-6 text-indigo-600" /> TECH
						</div>
					</div>
				</div>
			</div>
		</div>

	</section>

	<!-- Features Grid -->
	<section id="features" class="relative bg-slate-900 py-32 overflow-hidden">
		<!-- Background Decoration -->
		<div class="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/10 blur-[120px] rounded-full"></div>
		
		<div class="mx-auto max-w-7xl px-6 lg:px-8">
			<div class="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:items-center">
				<div class="relative z-10">
					<h2 class="text-sm font-black tracking-[0.2em] text-indigo-400 uppercase mb-4">{marketing.features.preheader}</h2>
					<p class="text-4xl font-black text-white sm:text-6xl leading-[1.1]">
						{marketing.features.headline}
					</p>
					<p class="mt-8 text-xl leading-relaxed text-slate-400 max-w-xl">
						{marketing.features.description}
					</p>
					
					<div class="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-6">
						<div class="group rounded-2xl bg-white/5 border border-white/10 p-6 transition-all hover:bg-white/10 hover:border-indigo-500/50">
							<div class="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 mb-5 group-hover:scale-110 transition-transform">
								<Package class="h-6 w-6" />
							</div>
							<h3 class="font-bold text-white text-lg mb-2">Multi-Warehouse</h3>
							<p class="text-slate-400 text-sm leading-relaxed">Kelola stok di berbagai lokasi dengan update otomatis real-time.</p>
						</div>
						<div class="group rounded-2xl bg-white/5 border border-white/10 p-6 transition-all hover:bg-white/10 hover:border-indigo-500/50">
							<div class="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300 mb-5 group-hover:scale-110 transition-transform">
								<ShoppingBag class="h-6 w-6" />
							</div>
							<h3 class="font-bold text-white text-lg mb-2">Sales Cycle</h3>
							<p class="text-slate-400 text-sm leading-relaxed">Pantau piutang dan utang dari penawaran hingga tagihan lunas.</p>
						</div>
					</div>
				</div>
				
				<div class="relative group">
					<!-- Interactive Accounting Engine Illustration -->
					<div class="rounded-[2.5rem] bg-gradient-to-br from-indigo-500/20 to-transparent p-px">
						<div class="rounded-[2.4rem] bg-slate-950 p-6 sm:p-10 border border-white/5 shadow-2xl overflow-hidden relative">
							<div class="flex flex-col gap-8 relative z-10">
								<!-- Input Side -->
								<div class="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 group-hover:bg-indigo-500/10 transition-colors">
									<div class="flex items-center gap-4">
										<div class="h-10 w-10 rounded-lg bg-green-500/20 flex items-center justify-center">
											<Plus class="h-5 w-5 text-green-400" />
										</div>
										<div class="text-sm font-bold text-white uppercase tracking-wider">New Sale: Rp 2.500.000</div>
									</div>
									<div class="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
								</div>
								
								<!-- Processing Arrow -->
								<div class="flex justify-center -my-4 h-12 relative">
									<div class="w-px h-full bg-gradient-to-b from-indigo-500 to-transparent"></div>
									<div class="absolute bottom-0 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,1)]"></div>
								</div>
								
								<!-- Result Side -->
								<div class="rounded-2xl bg-white/5 border border-white/10 p-6 space-y-4">
									<div class="flex justify-between items-center pb-2 border-b border-white/5">
										<div class="text-[10px] font-black text-slate-500 uppercase">Automated Journal Entry</div>
										<div class="text-[10px] font-black text-indigo-400">#Jrn-2026-0042</div>
									</div>
									<div class="space-y-3">
										<div class="flex justify-between items-center">
											<div class="text-sm text-slate-300 font-mono">1011 - Cash at Bank</div>
											<div class="text-sm text-green-400 font-mono">2.500.000</div>
										</div>
										<div class="flex justify-between items-center pl-6">
											<div class="text-sm text-slate-400 font-mono">4001 - Sales Revenue</div>
											<div class="text-sm text-red-400 font-mono">(2.500.000)</div>
										</div>
									</div>
									<div class="pt-4 flex items-center gap-2">
										<div class="h-2 w-2 rounded-full bg-indigo-500"></div>
										<div class="text-[10px] font-bold text-indigo-400 uppercase letter-wider">Double-entry balanced</div>
									</div>
								</div>
							</div>
							
							<!-- Background Gradients for Illustration -->
							<div class="absolute -right-20 -top-20 h-60 w-60 bg-indigo-500/20 blur-[80px] rounded-full"></div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- Pricing Section -->
	<section id="pricing" class="py-32 relative overflow-hidden bg-white">
		<div class="mx-auto max-w-7xl px-6 lg:px-8">
			<div class="text-center mb-20">
				<h2 class="text-sm font-black tracking-[0.3em] text-indigo-600 uppercase mb-4">Tarif Transparan</h2>
				<p class="text-4xl font-black text-slate-900 sm:text-6xl">Pilih paket sesuai skala bisnis Anda.</p>
				<p class="mt-6 text-lg text-slate-500 max-w-2xl mx-auto">Mulai gratis untuk bisnis mikro, upgrade kapan pun Anda siap untuk tumbuh lebih besar.</p>
			</div>
			
			<div class="grid grid-cols-1 gap-8 md:grid-cols-3">
				{#each marketTiers as tier}
					<div class="relative flex flex-col rounded-[2.5rem] border-2 transition-all duration-500 hover:-translate-y-4 hover:shadow-[0_32px_64px_-16px_rgba(79,70,229,0.15)] p-10 {tier.popular ? 'border-indigo-600 bg-white ring-8 ring-indigo-50 shadow-2xl' : 'border-slate-100 bg-white shadow-sm'} group">
						{#if tier.popular}
							<div class="absolute -top-5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-2 text-[10px] font-black tracking-widest text-white uppercase shadow-lg shadow-indigo-200">
								Paling Direkomendasikan
							</div>
						{/if}
						
						<div class="mb-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 shadow-inner group-hover:scale-110 transition-transform">
							<tier.icon class="h-8 w-8 text-indigo-600" />
						</div>
						
						<h3 class="text-2xl font-black text-slate-900">{tier.name}</h3>
						<p class="mt-2 text-sm font-bold text-slate-400 uppercase tracking-wider">{tier.target}</p>
						
						<div class="mt-8 flex items-baseline gap-2">
							<span class="text-5xl font-black text-slate-900 tracking-tighter">{tier.price}</span>
							<span class="text-sm font-bold text-slate-400">{tier.period}</span>
						</div>
						
						<div class="mt-10 pt-10 border-t border-slate-50 flex-1">
							<ul class="mt-8 space-y-4 text-sm leading-6 text-slate-600">
								{#each tier.features as feature}
									<li class="flex gap-x-3">
										<Check class="h-6 w-5 flex-none text-indigo-600" aria-hidden="true" />
										{feature}
									</li>
								{/each}
							</ul>
						</div>
						
						<a 
							href="/register?plan={tier.name.toLowerCase()}&trial=true" 
							aria-describedby={tier.name} 
							class="mt-8 block rounded-xl px-3 py-2 text-center text-sm font-bold leading-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 transition-all hover:scale-105 {tier.popular ? 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 focus-visible:outline-indigo-500' : 'bg-slate-900 text-white hover:bg-slate-800 focus-visible:outline-white'}"
						>
							Coba Gratis 14 Hari
						</a>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- Market Solutions -->
	<section id="solutions" class="bg-slate-50 py-32 border-t border-slate-100">
		<div class="mx-auto max-w-7xl px-6 lg:px-8">
			<div class="grid grid-cols-1 gap-12 lg:grid-cols-3">
				<div class="group p-8 rounded-3xl bg-white shadow-sm border border-slate-100 transition-all hover:shadow-xl hover:-translate-y-1">
					<div class="bg-indigo-600/10 p-4 w-fit rounded-2xl mb-8 group-hover:scale-110 transition-transform">
						<Users class="h-6 w-6 text-indigo-600" />
					</div>
					<h3 class="text-xl font-black text-slate-900 mb-4">Tier 1: Starter</h3>
					<p class="text-slate-500 text-sm leading-relaxed mb-8">Cocok untuk UMKM yang baru memulai digitalisasi pencatatan. Fokus pada POS dan kontrol stok dasar.</p>
					<a href="#pricing" class="flex items-center gap-2 text-xs font-black text-indigo-600 uppercase tracking-[0.2em]">
						Pelajari Alur
						<ArrowUpRight class="h-4 w-4" />
					</a>
				</div>
				<div class="group p-8 rounded-3xl bg-white shadow-sm border border-slate-100 transition-all hover:shadow-xl hover:-translate-y-1">
					<div class="bg-blue-600/10 p-4 w-fit rounded-2xl mb-8 group-hover:scale-110 transition-transform">
						<BoxSelect class="h-6 w-6 text-blue-600" />
					</div>
					<h3 class="text-xl font-black text-slate-900 mb-4">Tier 2: Operator</h3>
					<p class="text-slate-500 text-sm leading-relaxed mb-8">Terbaik untuk distributor dan toko grosir yang butuh manajemen piutang, hutang, dan multi-warehouse.</p>
					<a href="#pricing" class="flex items-center gap-2 text-xs font-black text-blue-600 uppercase tracking-[0.2em]">
						Pelajari Alur
						<ArrowUpRight class="h-4 w-4" />
					</a>
				</div>
				<div class="group p-8 rounded-3xl bg-white shadow-sm border border-slate-100 transition-all hover:shadow-xl hover:-translate-y-1">
					<div class="bg-slate-900 p-4 w-fit rounded-2xl mb-8 group-hover:scale-110 transition-transform">
						<ShieldCheck class="h-6 w-6 text-white" />
					</div>
					<h3 class="text-xl font-black text-slate-900 mb-4">Tier 3: Compliant</h3>
					<p class="text-slate-500 text-sm leading-relaxed mb-8">Dirancang untuk korporasi kecil yang butuh laporan audit lengkap, manajemen aset, dan kepatuhan pajak.</p>
					<a href="#pricing" class="flex items-center gap-2 text-xs font-black text-slate-900 uppercase tracking-[0.2em]">
						Pelajari Alur
						<ArrowUpRight class="h-4 w-4" />
					</a>
				</div>
			</div>
		</div>
	</section>

	<!-- FAQ Section -->
	<section id="faq" class="py-32 bg-white relative">
		<div class="mx-auto max-w-7xl px-6 lg:px-8">
			<div class="grid grid-cols-1 gap-20 lg:grid-cols-3">
				<div>
					<h2 class="text-sm font-black tracking-[0.3em] text-indigo-600 uppercase mb-4">FAQ</h2>
					<p class="text-4xl font-black tracking-tight text-slate-900">Pertanyaan yang Sering Diajukan</p>
					<p class="mt-6 text-lg text-slate-500">Masih ragu? Berikut beberapa informasi krusial tentang Bukuo.</p>
					
					<div class="mt-10 p-6 rounded-[2rem] bg-indigo-50 border border-indigo-100">
						<p class="text-sm font-bold text-indigo-900 mb-2">Punya pertanyaan lain?</p>
						<p class="text-sm text-indigo-700 mb-6">Tim kami siap membantu operasional bisnis Anda 24/7.</p>
						<button class="w-full py-4 bg-white rounded-xl text-sm font-black text-indigo-600 shadow-sm border border-indigo-100 hover:shadow-md transition-shadow">Chat Support</button>
					</div>
				</div>
				<div class="lg:col-span-2 space-y-6">
					<div class="group rounded-3xl border border-slate-100 p-8 transition-all hover:bg-slate-50 hover:border-slate-200">
						<h3 class="text-lg font-black text-slate-900 mb-3">Apakah data saya aman?</h3>
						<p class="text-slate-500 text-sm leading-relaxed">Sangat aman. Kami menggunakan enkripsi AES-256 kelas industri dan melakukan backup data secara otomatis ke beberapa cluster server terpisah setiap jam.</p>
					</div>
					<div class="group rounded-3xl border border-slate-100 p-8 transition-all hover:bg-slate-50 hover:border-slate-200">
						<h3 class="text-lg font-black text-slate-900 mb-3">Apakah bisa diakses lewat smartphone?</h3>
						<p class="text-slate-500 text-sm leading-relaxed">Ya, Bukuo dirancang dengan filosofi mobile-first. Anda dapat memantau dashboard, stok, dan melakukan transaksi melalui browser smartphone dengan pengalaman aplikasi asli.</p>
					</div>
					<div class="group rounded-3xl border border-slate-100 p-8 transition-all hover:bg-slate-50 hover:border-slate-200">
						<h3 class="text-lg font-black text-slate-900 mb-3">Bisakah saya ekspor data ke Excel?</h3>
						<p class="text-slate-500 text-sm leading-relaxed">Tentu saja. Semua laporan keuangan, mutasi stok, dan data transaksi dapat diekspor kapan pun ke format Excel (XLSX) atau CSV untuk audit eksternal.</p>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- Testimonials Section -->
	<section class="py-24 bg-slate-900">
		<div class="mx-auto max-w-7xl px-6 lg:px-8">
			<div class="text-center mb-16">
				<h2 class="text-sm font-bold tracking-widest text-indigo-400 uppercase mb-4">Testimonial</h2>
				<p class="text-3xl font-bold text-white">Dipercaya oleh pelaku bisnis Indonesia</p>
			</div>
			
			<div class="grid grid-cols-1 md:grid-cols-3 gap-8">
				<div class="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
					<div class="flex gap-1 mb-6">
						{#each [1,2,3,4,5] as _}
							<svg class="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
								<path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
							</svg>
						{/each}
					</div>
					<p class="text-slate-300 mb-6 leading-relaxed">"Bukuo mengubah cara kami mengelola keuangan. Sekarang laporan bulanan selesai dalam hitungan menit, bukan lagi berhari-hari."</p>
					<div class="flex items-center gap-4">
						<div class="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">AW</div>
						<div>
							<p class="text-white font-medium">Andi Wijaya</p>
							<p class="text-slate-500 text-sm">CEO, PT Maju Bersama</p>
						</div>
					</div>
				</div>

				<div class="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
					<div class="flex gap-1 mb-6">
						{#each [1,2,3,4,5] as _}
							<svg class="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
								<path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
							</svg>
						{/each}
					</div>
					<p class="text-slate-300 mb-6 leading-relaxed">"Fitur multi-gudang sangat membantu bisnis distribusi kami. Stok selalu akurat dan otomatis tersinkronisasi."</p>
					<div class="flex items-center gap-4">
						<div class="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">SS</div>
						<div>
							<p class="text-white font-medium">Siti Sasmita</p>
							<p class="text-slate-500 text-sm">Owner, Toko Sumber Jaya</p>
						</div>
					</div>
				</div>

				<div class="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
					<div class="flex gap-1 mb-6">
						{#each [1,2,3,4,5] as _}
							<svg class="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
								<path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
							</svg>
						{/each}
					</div>
					<p class="text-slate-300 mb-6 leading-relaxed">"Support tim Bukuo luar biasa responsif. Implementasi berjalan lancar dan tim kami cepat adaptasi."</p>
					<div class="flex items-center gap-4">
						<div class="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">BR</div>
						<div>
							<p class="text-white font-medium">Budi Raharjo</p>
							<p class="text-slate-500 text-sm">Finance Manager, CV Abadi</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- Footer -->
	<footer class="relative overflow-hidden border-t border-slate-100 bg-white pb-12 pt-24">
		<div class="mx-auto max-w-7xl px-6 lg:px-8">
			<div class="xl:grid xl:grid-cols-3 xl:gap-8">
				<div class="space-y-8">
					<div class="flex items-center gap-2">
						<div class="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 font-black text-white text-xl">B</div>
						<span class="text-2xl font-black tracking-tight text-slate-900">Bukuo</span>
					</div>
					<p class="text-sm leading-6 text-slate-500 max-w-xs">
						Platform akuntansi modern untuk UMKM Indonesia. Membantu bisnis naik kelas dengan pencatatan yang cerdas dan sesuai standar.
					</p>
					<div class="flex gap-6">
						<!-- Social Links -->
						<a href="https://x.com/bukuo" class="text-slate-400 hover:text-slate-500">
							<span class="sr-only">X</span>
							<svg class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M13.6823 10.6218L20.2391 3H18.6854L12.9921 9.61756L8.44486 3H3.2002L10.0765 13.0074L3.2002 21H4.75404L10.7663 14.0117L15.5681 21H20.7998L13.6821 10.6218H13.6823Z"/></svg>
						</a>
						<a href="https://github.com/bukuo" class="text-slate-400 hover:text-slate-500">
							<span class="sr-only">GitHub</span>
							<Github class="h-6 w-6" />
						</a>
					</div>
				</div>
				<div class="mt-16 grid grid-cols-2 gap-8 xl:col-span-2 xl:mt-0">
					<div class="md:grid md:grid-cols-2 md:gap-8">
						<div>
							<h3 class="text-sm font-bold leading-6 text-slate-900 uppercase tracking-widest">Produk</h3>
							<ul role="list" class="mt-6 space-y-4">
								<li><a href="#features" class="text-sm leading-6 text-slate-500 hover:text-indigo-600">Fitur Utama</a></li>
								<li><a href="#pricing" class="text-sm leading-6 text-slate-500 hover:text-indigo-600">Harga</a></li>
								<li><a href="/changelog" class="text-sm leading-6 text-slate-500 hover:text-indigo-600">Update Produk</a></li>
							</ul>
						</div>
						<div class="mt-10 md:mt-0">
							<h3 class="text-sm font-bold leading-6 text-slate-900 uppercase tracking-widest">Solusi</h3>
							<ul role="list" class="mt-6 space-y-4">
								<li><a href="/solutions/retail" class="text-sm leading-6 text-slate-500 hover:text-indigo-600">Retail & POS</a></li>
								<li><a href="/solutions/service" class="text-sm leading-6 text-slate-500 hover:text-indigo-600">Jasa & Service</a></li>
								<li><a href="/solutions/manufacturing" class="text-sm leading-6 text-slate-500 hover:text-indigo-600">Manufaktur Sederhana</a></li>
							</ul>
						</div>
					</div>
					<div class="md:grid md:grid-cols-2 md:gap-8">
						<div>
							<h3 class="text-sm font-bold leading-6 text-slate-900 uppercase tracking-widest">Perusahaan</h3>
							<ul role="list" class="mt-6 space-y-4">
								<li><a href="/about" class="text-sm leading-6 text-slate-500 hover:text-indigo-600">Tentang Kami</a></li>
								<li><a href="/blog" class="text-sm leading-6 text-slate-500 hover:text-indigo-600">Blog Keuangan</a></li>
								<li><a href="/careers" class="text-sm leading-6 text-slate-500 hover:text-indigo-600">Karir</a></li>
							</ul>
						</div>
						<div class="mt-10 md:mt-0">
							<h3 class="text-sm font-bold leading-6 text-slate-900 uppercase tracking-widest">Legal</h3>
							<ul role="list" class="mt-6 space-y-4">
								<li><a href="/privacy" class="text-sm leading-6 text-slate-500 hover:text-indigo-600">Privasi</a></li>
								<li><a href="/terms" class="text-sm leading-6 text-slate-500 hover:text-indigo-600">Syarat & Ketentuan</a></li>
								<li><a href="/compliance" class="text-sm leading-6 text-slate-500 hover:text-indigo-600">Kepatuhan PSAK</a></li>
							</ul>
						</div>
					</div>
				</div>
			</div>
			<div class="mt-16 border-t border-slate-900/5 pt-8 sm:mt-20 lg:mt-24 flex flex-col md:flex-row justify-between items-center gap-4">
				<p class="text-xs leading-5 text-slate-400">
					&copy; 2026 Bukuo (PT Bukuo Akuntansi Digital). Terdaftar & Diawasi oleh OJK (Sandbox).
				</p>
				<div class="flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
					<span>Made with ❤️ in Jakarta</span>
				</div>
			</div>
		</div>
	</footer>
</div>

<style>
	:global(html) {
		scroll-behavior: smooth;
	}

	.reveal-content {
		animation: reveal 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
		opacity: 0;
		transform: translateY(20px);
	}

	@keyframes reveal {
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.reveal-delay-1 { animation-delay: 0.2s; }
	.reveal-delay-2 { animation-delay: 0.4s; }
	.reveal-delay-3 { animation-delay: 0.6s; }
</style>

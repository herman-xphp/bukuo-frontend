<script lang="ts">
    import { onMount } from 'svelte';
    import { Chart, registerables, type ChartConfiguration } from 'chart.js';
    import 'chartjs-adapter-date-fns';
    import type { SalesTrendItem } from '$lib/types';
    Chart.register(...registerables);

    let { data } = $props<{ data: SalesTrendItem[] }>();
    let canvas: HTMLCanvasElement;
    let chart: Chart;

    $effect(() => {
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            if (chart) chart.destroy();

            // Explicitly cast mapped data to avoid any implicitness
            const labels = data.map((d: SalesTrendItem) => d.date);
            const values = data.map((d: SalesTrendItem) => Number(d.amount));

            const config: ChartConfiguration = {
                type: 'line',
                data: {
                    labels,
                    datasets: [{
                        label: 'Revenue',
                        data: values,
                        borderColor: '#10b981', // emerald-500
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            mode: 'index',
                            intersect: false,
                             callbacks: {
                                label: function(context) {
                                    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(Number(context.parsed.y));
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            type: 'time',
                            time: { unit: 'day' },
                            grid: { display: false }
                        },
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: (value) => new Intl.NumberFormat('id-ID', { notation: 'compact' }).format(Number(value))
                            }
                        }
                    }
                }
            };

            chart = new Chart(ctx, config);
        }
    });
</script>

<div class="h-[300px] w-full">
    <canvas bind:this={canvas}></canvas>
</div>

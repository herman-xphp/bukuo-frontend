<script lang="ts">
    import { Chart, registerables, type ChartConfiguration } from 'chart.js';
    import type { ExpenseBreakdownItem } from '$lib/types'; // Add import
    Chart.register(...registerables);

    let { data } = $props<{ data: ExpenseBreakdownItem[] }>();
    let canvas: HTMLCanvasElement;
    let chart: Chart;

    $effect(() => {
        if (canvas && data) {
             const ctx = canvas.getContext('2d');
            if (!ctx) return;

            if (chart) chart.destroy();
            
            // Sort by amount desc
            const sorted = [...data].sort((a, b) => Number(b.amount) - Number(a.amount));
            // Take top 5
            const top5 = sorted.slice(0, 5);

            const config: ChartConfiguration = {
                type: 'doughnut',
                data: {
                    labels: top5.map((d: ExpenseBreakdownItem) => d.category),
                    datasets: [{
                        data: top5.map((d: ExpenseBreakdownItem) => Number(d.amount)),
                        backgroundColor: [
                            '#ef4444', // red
                            '#f97316', // orange
                            '#eab308', // yellow
                            '#3b82f6', // blue
                            '#8b5cf6', // violet
                            '#64748b'  // slate
                        ],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'right' },
                         tooltip: {
                             callbacks: {
                                label: function(context) {
                                     const val = Number(context.parsed);
                                      return context.label + ': ' + new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(val);
                                }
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

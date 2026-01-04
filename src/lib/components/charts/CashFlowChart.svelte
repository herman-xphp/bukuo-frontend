<script lang="ts">
    import { Chart, registerables, type ChartConfiguration } from 'chart.js';
    import 'chartjs-adapter-date-fns';
    import type { CashFlowTrendItem } from '$lib/types'; // Add import
    Chart.register(...registerables);

    let { data } = $props<{ data: CashFlowTrendItem[] }>();
    let canvas: HTMLCanvasElement;
    let chart: Chart;

    $effect(() => {
        if (canvas && data) {
             const ctx = canvas.getContext('2d');
            if (!ctx) return;

            if (chart) chart.destroy();

            const labels = data.map((d: CashFlowTrendItem) => d.date);
            const incoming = data.map((d: CashFlowTrendItem) => Number(d.incoming));
            const outgoing = data.map((d: CashFlowTrendItem) => -Math.abs(Number(d.outgoing)));
            const netChange = data.map((d: CashFlowTrendItem) => Number(d.net_change));

            const config: ChartConfiguration = {
                type: 'bar',
                data: {
                    labels,
                    datasets: [
                         {
                            label: 'Incoming',
                            data: incoming,
                            backgroundColor: '#22c55e', // green-500
                             stack: 'stack0'
                        },
                         {
                            label: 'Outgoing',
                            data: outgoing,
                            backgroundColor: '#ef4444', // red-500
                            stack: 'stack0'
                        },
                         {
                            label: 'Net Change',
                            type: 'line',
                            data: netChange,
                            borderColor: '#3b82f6', // blue
                            tension: 0.4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'top' },
                        tooltip: {
                             callbacks: {
                                label: function(context) {
                                    return context.dataset.label + ': ' + new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(Number(context.parsed.y));
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                             type: 'time',
                            time: { unit: 'day' },
                             stacked: true
                        },
                        y: {
                            stacked: true, // For bars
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

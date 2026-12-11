'use client';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

const compact = (v) => (v >= 1000 ? v / 1000 + 'k' : v);

export function CollectionLine({ labels, values, dark }) {
  const text = dark ? '#94a3b8' : '#64748b';
  const grid = dark ? '#22304a' : '#eef2f7';
  return (
    <Line
      data={{
        labels,
        datasets: [{
          label: 'Collection', data: values, borderColor: '#2563EB', backgroundColor: 'rgba(37,99,235,.14)',
          fill: true, tension: 0.4, pointRadius: 3, pointHoverRadius: 6, pointBackgroundColor: '#2563EB',
        }],
      }}
      options={{
        maintainAspectRatio: false,
        animation: { duration: 900, easing: 'easeOutQuart' },
        interaction: { intersect: false, mode: 'index' },
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: grid }, ticks: { color: text, font: { size: 11 }, maxTicksLimit: 5, callback: compact } },
          x: { grid: { display: false }, ticks: { color: text, font: { size: 11 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 6 } },
        },
      }}
    />
  );
}

export function PaidDonut({ paid, unpaid, colors, legend = false, dark }) {
  return (
    <Doughnut
      data={{ labels: ['Paid', 'Unpaid'], datasets: [{ data: [paid, unpaid], backgroundColor: colors, borderWidth: 0, hoverOffset: 6 }] }}
      options={{
        maintainAspectRatio: false,
        cutout: '72%',
        animation: { animateRotate: true, duration: 1000 },
        plugins: { legend: legend ? { position: 'bottom', labels: { color: dark ? '#94a3b8' : '#64748b', usePointStyle: true, boxWidth: 8 } } : { display: false } },
      }}
    />
  );
}

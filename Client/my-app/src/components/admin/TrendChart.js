import React, { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

const TrendChart = ({ title, data, timeRange }) => {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const chartData = {
      labels: ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4', 'Tuần 5', 'Tuần 6'],
      datasets: [
        {
          label: 'Tickets mới',
          data: [12, 19, 3, 5, 2, 3],
          borderColor: 'rgb(75, 192, 192)',
          tension: 0.1,
        },
        {
          label: 'Tickets đã giải quyết',
          data: [8, 15, 5, 4, 6, 7],
          borderColor: 'rgb(255, 99, 132)',
          tension: 0.1,
        },
      ],
    };

    const ctx = canvasRef.current.getContext('2d');
    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: chartData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [data, timeRange]);

  return (
    <div className="card border-0 shadow-sm h-100">
      <div className="card-header bg-white border-bottom-0 py-3">
        <h6 className="fw-semibold text-dark mb-0">{title}</h6>
      </div>
      <div className="card-body">
        <canvas ref={canvasRef}></canvas>
      </div>
    </div>
  );
};

export default TrendChart;
import { useEffect, useRef } from 'react';
import { createChart, CandlestickSeries, LineSeries } from 'lightweight-charts';

export default function StockChart({ data }) {
  const chartContainerRef = useRef(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: '#0d1117' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: '#1e293b' },
        horzLines: { color: '#1e293b' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 380,
      timeScale: { borderColor: '#334155' },
      rightPriceScale: { borderColor: '#334155' },
    });

    // Red & Green Candlestick Series
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#10b981',
      downColor: '#f43f5e',
      borderVisible: false,
      wickUpColor: '#10b981',
      wickDownColor: '#f43f5e',
    });
    candleSeries.setData(data);

    // 20-SMA Overlay Line
    const smaSeries = chart.addSeries(LineSeries, {
      color: '#34d399',
      lineWidth: 2,
    });
    smaSeries.setData(data.map((d) => ({ time: d.time, value: d.sma20 })));

    chart.timeScale().fitContent();

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [data]);

  return (
    <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-4 transition-all duration-300 hover:border-emerald-500/30">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-trade-gradient">
          Daily Bull/Bear Candlestick Chart + 20-SMA
        </span>
        <span className="text-xs text-slate-400">NSE • INR</span>
      </div>
      <div ref={chartContainerRef} className="w-full" />
    </div>
  );
}
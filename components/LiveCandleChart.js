'use client';
import { useEffect, useRef, useState } from 'react';
import { createChart, CandlestickSeries, LineSeries, AreaSeries } from 'lightweight-charts';

export default function LiveCandleChart({ candles = [], livePrice = 0, height = 360 }) {
  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const lastCandleRef = useRef(null);
  const [chartType, setChartType] = useState('candles'); // 'candles' | 'line' | 'area'

  useEffect(() => {
    if (!containerRef.current) return;
    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height,
      layout: {
        background: { color: '#ffffff' },
        textColor: '#334155',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      },
      grid: {
        vertLines: { color: '#f1f5f9' },
        horzLines: { color: '#f1f5f9' },
      },
      crosshair: { mode: 1 },
      rightPriceScale: { borderColor: '#e2e8f0' },
      timeScale: { borderColor: '#e2e8f0', timeVisible: true, secondsVisible: false },
    });

    let series;
    if (chartType === 'line') {
      series = chart.addSeries(LineSeries, { color: '#2563eb', lineWidth: 2 });
    } else if (chartType === 'area') {
      series = chart.addSeries(AreaSeries, {
        lineColor: '#2563eb',
        topColor: 'rgba(37, 99, 235, 0.25)',
        bottomColor: 'rgba(37, 99, 235, 0.02)',
        lineWidth: 2,
      });
    } else {
      series = chart.addSeries(CandlestickSeries, {
        upColor: '#10b981',
        downColor: '#ef4444',
        borderVisible: false,
        wickUpColor: '#10b981',
        wickDownColor: '#ef4444',
      });
    }

    chartRef.current = chart;
    seriesRef.current = series;

    const handleResize = () => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [height, chartType]);

  useEffect(() => {
    if (!seriesRef.current || !candles.length) return;
    const nowSec = Math.floor(Date.now() / 1000);
    const formatted = candles
      .map((c, idx) => {
        const rawT = c.time != null ? Number(c.time) : (nowSec - (candles.length - 1 - idx) * 300);
        return {
          time: Math.floor(rawT > 1e12 ? rawT / 1000 : rawT),
          open: Number(c.open),
          high: Number(c.high),
          low: Number(c.low),
          close: Number(c.close),
          value: Number(c.close),
        };
      })
      .filter((c) => !isNaN(c.time) && !isNaN(c.close))
      .sort((a, b) => a.time - b.time);

    if (!formatted.length) return;
    seriesRef.current.setData(formatted);
    lastCandleRef.current = { ...formatted[formatted.length - 1] };
    chartRef.current?.timeScale().fitContent();
  }, [candles, chartType]);

  useEffect(() => {
    if (!seriesRef.current || !lastCandleRef.current || !livePrice || livePrice <= 0) return;
    const updated = {
      ...lastCandleRef.current,
      close: livePrice,
      value: livePrice,
      high: Math.max(lastCandleRef.current.high, livePrice),
      low: Math.min(lastCandleRef.current.low, livePrice),
    };
    lastCandleRef.current = updated;
    seriesRef.current.update(updated);
  }, [livePrice]);

  const zoom = (factor) => {
    const ts = chartRef.current?.timeScale();
    if (!ts) return;
    const range = ts.getVisibleLogicalRange();
    if (!range) return;
    const span = range.to - range.from;
    const center = (range.from + range.to) / 2;
    const newSpan = Math.max(10, span * factor);
    ts.setVisibleLogicalRange({ from: center - newSpan / 2, to: center + newSpan / 2 });
  };

  const resetChart = () => {
    chartRef.current?.timeScale().fitContent();
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 4 }}>
          {['candles', 'line', 'area'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setChartType(t)}
              style={{
                padding: '4px 10px',
                borderRadius: 6,
                border: '1px solid #e2e8f0',
                background: chartType === t ? '#0f172a' : '#f8fafc',
                color: chartType === t ? '#fff' : '#475569',
                fontSize: 11.5,
                fontWeight: 600,
                cursor: 'pointer',
                textTransform: 'capitalize',
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button type="button" onClick={() => zoom(0.75)} style={{ padding: '4px 9px', borderRadius: 6, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#334155', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>+</button>
          <button type="button" onClick={() => zoom(1.3)} style={{ padding: '4px 9px', borderRadius: 6, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#334155', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>-</button>
          <button type="button" onClick={resetChart} style={{ padding: '4px 9px', borderRadius: 6, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#334155', fontSize: 11.5, fontWeight: 600, cursor: 'pointer' }}>Reset</button>
        </div>
      </div>
      <div ref={containerRef} style={{ width: '100%', height }} />
    </div>
  );
}

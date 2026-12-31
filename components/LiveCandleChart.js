'use client';
import { useEffect, useRef } from 'react';
import { createChart, CandlestickSeries } from 'lightweight-charts';

export default function LiveCandleChart({ candles = [], livePrice = 0, height = 360 }) {
  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const lastCandleRef = useRef(null);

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

    const series = chart.addSeries(CandlestickSeries, {
      upColor: '#10b981',
      downColor: '#ef4444',
      borderVisible: false,
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444',
    });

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
  }, [height]);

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
        };
      })
      .filter((c) => !isNaN(c.time) && !isNaN(c.close))
      .sort((a, b) => a.time - b.time);

    if (!formatted.length) return;
    seriesRef.current.setData(formatted);
    lastCandleRef.current = { ...formatted[formatted.length - 1] };
    chartRef.current?.timeScale().fitContent();
  }, [candles]);

  useEffect(() => {
    if (!seriesRef.current || !lastCandleRef.current || !livePrice || livePrice <= 0) return;
    const updated = {
      ...lastCandleRef.current,
      close: livePrice,
      high: Math.max(lastCandleRef.current.high, livePrice),
      low: Math.min(lastCandleRef.current.low, livePrice),
    };
    lastCandleRef.current = updated;
    seriesRef.current.update(updated);
  }, [livePrice]);

  return <div ref={containerRef} style={{ width: '100%', height }} />;
}

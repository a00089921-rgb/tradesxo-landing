'use client';
import { useEffect, useRef, useState } from 'react';
import { createChart, CandlestickSeries, LineSeries, AreaSeries, HistogramSeries } from 'lightweight-charts';

function calcSMA(data, period = 14) {
  const out = [];
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) sum += data[i - j].close;
    out.push({ time: data[i].time, value: sum / period });
  }
  return out;
}

function calcEMA(data, period = 14) {
  if (data.length < period) return [];
  const k = 2 / (period + 1);
  let ema = data.slice(0, period).reduce((a, b) => a + b.close, 0) / period;
  const out = [{ time: data[period - 1].time, value: ema }];
  for (let i = period; i < data.length; i++) {
    ema = data[i].close * k + ema * (1 - k);
    out.push({ time: data[i].time, value: ema });
  }
  return out;
}

export default function LiveCandleChart({ candles = [], livePrice = 0, height = 380 }) {
  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const lastCandleRef = useRef(null);
  const [chartType, setChartType] = useState('candles');
  const [indicators, setIndicators] = useState({ MA: false, EMA: false, BOLL: false, VOL: false });

  const toggleInd = (key) => setIndicators((prev) => ({ ...prev, [key]: !prev[key] }));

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

    if (formatted.length) {
      series.setData(formatted);
      lastCandleRef.current = { ...formatted[formatted.length - 1] };

      if (indicators.MA) {
        const maSeries = chart.addSeries(LineSeries, { color: '#f59e0b', lineWidth: 1.5, priceLineVisible: false });
        maSeries.setData(calcSMA(formatted, 10));
      }
      if (indicators.EMA) {
        const emaSeries = chart.addSeries(LineSeries, { color: '#8b5cf6', lineWidth: 1.5, priceLineVisible: false });
        emaSeries.setData(calcEMA(formatted, 10));
      }
      if (indicators.BOLL) {
        const sma = calcSMA(formatted, 10);
        const upper = sma.map((p) => ({ time: p.time, value: p.value * 1.002 }));
        const lower = sma.map((p) => ({ time: p.time, value: p.value * 0.998 }));
        const uS = chart.addSeries(LineSeries, { color: '#06b6d4', lineWidth: 1, priceLineVisible: false });
        const lS = chart.addSeries(LineSeries, { color: '#06b6d4', lineWidth: 1, priceLineVisible: false });
        uS.setData(upper);
        lS.setData(lower);
      }
      if (indicators.VOL) {
        const volSeries = chart.addSeries(HistogramSeries, {
          priceFormat: { type: 'volume' },
          priceScaleId: '',
        });
        volSeries.priceScale().applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
        volSeries.setData(
          formatted.map((c) => ({
            time: c.time,
            value: Math.abs(c.high - c.low) * 1000 + 100,
            color: c.close >= c.open ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)',
          }))
        );
      }

      chart.timeScale().fitContent();
    }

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
  }, [height, chartType, candles, indicators]);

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

  return (
    <div>
      {/* Indicator & Chart Type Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 4, overflowX: 'auto' }}>
          {['MA', 'EMA', 'BOLL', 'VOL'].map((ind) => (
            <button
              key={ind}
              type="button"
              onClick={() => toggleInd(ind)}
              style={{
                padding: '4px 9px',
                borderRadius: 6,
                border: '1px solid #cbd5e1',
                background: indicators[ind] ? '#2563eb' : '#ffffff',
                color: indicators[ind] ? '#ffffff' : '#334155',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {ind}
            </button>
          ))}
          {['candles', 'line', 'area'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setChartType(t)}
              style={{
                padding: '4px 9px',
                borderRadius: 6,
                border: '1px solid #e2e8f0',
                background: chartType === t ? '#0f172a' : '#f8fafc',
                color: chartType === t ? '#fff' : '#475569',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                textTransform: 'capitalize',
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <span style={{ fontSize: 10.5, fontWeight: 700, color: '#059669', background: '#ecfdf5', padding: '3px 7px', borderRadius: 5 }}>IST (UTC+5:30)</span>
          <button type="button" onClick={() => zoom(0.75)} style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#334155', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>+</button>
          <button type="button" onClick={() => zoom(1.3)} style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#334155', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>-</button>
          <button type="button" onClick={() => chartRef.current?.timeScale().fitContent()} style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#334155', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>Reset</button>
        </div>
      </div>
      <div ref={containerRef} style={{ width: '100%', height }} />
    </div>
  );
}

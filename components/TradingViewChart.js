'use client';
import { useEffect, useRef } from 'react';

const TV_MAP = {
  'NIFTY 50': 'CAPITALCOM:INDIA50',
  'NIFTY BANK': 'CAPITALCOM:INDIA50',
  'SENSEX': 'BSE:SENSEX',
  'RELIANCE': 'BSE:RELIANCE',
  'TCS': 'BSE:TCS',
  'HDFCBANK': 'BSE:HDFCBANK',
  'ICICIBANK': 'BSE:ICICIBANK',
  'INFY': 'BSE:INFY',
  'EUR/USD': 'FX:EURUSD',
  'GBP/USD': 'FX:GBPUSD',
  'USD/JPY': 'FX:USDJPY',
  'AUD/USD': 'FX:AUDUSD',
  'USD/INR': 'FX_IDC:USDINR',
  'EUR/INR': 'FX_IDC:EURINR',
  'BTC/USDT': 'BINANCE:BTCUSDT',
  'ETH/USDT': 'BINANCE:ETHUSDT',
  'SOL/USDT': 'BINANCE:SOLUSDT',
  'BNB/USDT': 'BINANCE:BNBUSDT',
  'XRP/USDT': 'BINANCE:XRPUSDT',
  'DOGE/USDT': 'BINANCE:DOGEUSDT',
};

export default function TradingViewChart({ symbol, interval }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const tvSymbol = TV_MAP[symbol] || 'NSE:NIFTY';
    const tvInterval = interval === '1D' ? 'D' : interval.replace('m', '').replace('h', '60');
    const containerId = 'tv_chart_container';

    const initWidget = () => {
      if (typeof window !== 'undefined' && window.TradingView && containerRef.current) {
        containerRef.current.innerHTML = '';
        new window.TradingView.widget({
          autosize: true,
          symbol: tvSymbol,
          interval: tvInterval,
          timezone: 'Asia/Kolkata',
          theme: 'light',
          style: '1',
          locale: 'en',
          toolbar_bg: '#ffffff',
          enable_publishing: false,
          hide_top_toolbar: false,
          hide_legend: false,
          save_image: true,
          container_id: containerId,
        });
      }
    };

    if (window.TradingView) {
      initWidget();
    } else {
      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/tv.js';
      script.async = true;
      script.onload = initWidget;
      document.head.appendChild(script);
    }
  }, [symbol, interval]);

  return (
    <div
      id="tv_chart_container"
      ref={containerRef}
      style={{ width: '100%', height: 420, borderRadius: 12, overflow: 'hidden' }}
    />
  );
}

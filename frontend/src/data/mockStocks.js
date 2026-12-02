export const MOCK_STOCKS = [
  {
    symbol: 'RELIANCE.NS',
    name: 'Reliance Industries Ltd',
    price: 1315.40,
    change: 18.25,
    percent: 1.41,
    rsi: 58.4,
    sma20: 1298.10,
    sma50: 1275.50,
    signal: 'Bullish (Above 20-SMA)',
  },
  {
    symbol: 'TCS.NS',
    name: 'Tata Consultancy Services',
    price: 4120.80,
    change: -24.50,
    percent: -0.59,
    rsi: 44.2,
    sma20: 4155.00,
    sma50: 4090.30,
    signal: 'Bearish (Below 20-SMA)',
  },
  {
    symbol: 'HDFCBANK.NS',
    name: 'HDFC Bank Ltd',
    price: 1745.00,
    change: 31.10,
    percent: 1.81,
    rsi: 72.6,
    sma20: 1690.40,
    sma50: 1650.00,
    signal: 'Overbought (Potential Sell)',
  },
  {
    symbol: 'TATAMOTORS.NS',
    name: 'Tata Motors Ltd',
    price: 795.60,
    change: -15.40,
    percent: -1.90,
    rsi: 28.1,
    sma20: 830.20,
    sma50: 865.00,
    signal: 'Oversold (Potential Buy)',
  },
  {
    symbol: 'INFY.NS',
    name: 'Infosys Ltd',
    price: 1882.30,
    change: 12.75,
    percent: 0.68,
    rsi: 54.9,
    sma20: 1865.00,
    sma50: 1820.40,
    signal: 'Bullish (Above 20-SMA)',
  },
];

// Candlestick chart ke liye sample 30-day history generator
export function generateChartData(basePrice) {
  const data = [];
  let current = basePrice * 0.92;
  const today = new Date();

  for (let i = 30; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    const open = Number(current.toFixed(2));
    const volatility = basePrice * 0.018;
    const close = Number((open + (Math.random() - 0.46) * volatility).toFixed(2));
    const high = Number((Math.max(open, close) + Math.random() * (volatility * 0.6)).toFixed(2));
    const low = Number((Math.min(open, close) - Math.random() * (volatility * 0.6)).toFixed(2));

    data.push({
      time: dateStr,
      open,
      high,
      low,
      close,
      sma20: Number((((open + close) / 2) * 0.99).toFixed(2)),
    });

    current = close;
  }
  return data;
}
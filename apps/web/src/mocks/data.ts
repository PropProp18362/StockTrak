import type { ChartPoint, QuoteTile, SymbolSummary, TrendItem, Watchlist } from '@/types';

export const SYMBOL_DIRECTORY: SymbolSummary[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology Hardware', exchange: 'NASDAQ' },
  { symbol: 'MSFT', name: 'Microsoft Corporation', sector: 'Software', exchange: 'NASDAQ' },
  { symbol: 'GOOGL', name: 'Alphabet Inc. Class A', sector: 'Interactive Media', exchange: 'NASDAQ' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Internet Retail', exchange: 'NASDAQ' },
  { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Automobiles', exchange: 'NASDAQ' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', sector: 'Semiconductors', exchange: 'NASDAQ' },
  { symbol: 'META', name: 'Meta Platforms Inc.', sector: 'Interactive Media', exchange: 'NASDAQ' },
  { symbol: 'NFLX', name: 'Netflix Inc.', sector: 'Interactive Media', exchange: 'NASDAQ' },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', sector: 'Banks - Diversified', exchange: 'NYSE' },
  { symbol: 'V', name: 'Visa Inc.', sector: 'Credit Services', exchange: 'NYSE' },
  { symbol: 'MA', name: 'Mastercard Incorporated', sector: 'Credit Services', exchange: 'NYSE' },
  { symbol: 'BAC', name: 'Bank of America Corp', sector: 'Banks - Diversified', exchange: 'NYSE' },
  { symbol: 'AMD', name: 'Advanced Micro Devices', sector: 'Semiconductors', exchange: 'NASDAQ' },
  { symbol: 'SHOP', name: 'Shopify Inc.', sector: 'Software - Infrastructure', exchange: 'NYSE' },
  { symbol: 'UBER', name: 'Uber Technologies Inc.', sector: 'Software - Application', exchange: 'NYSE' }
];

export const INITIAL_WATCHLISTS: Watchlist[] = [
  {
    id: 'core-tech',
    name: 'Core Tech',
    symbols: ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA']
  },
  {
    id: 'innovation',
    name: 'Innovation',
    symbols: ['TSLA', 'META', 'NFLX', 'SHOP', 'AMD']
  }
];

export const QUOTE_SEED: Record<string, QuoteTile> = {
  AAPL: {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 186.21,
    change: 1.14,
    changePercent: 0.62,
    high: 187.45,
    low: 184.9,
    open: 185.02,
    previousClose: 185.07,
    volume: 53422145,
    updatedAt: new Date().toISOString(),
    marketCap: 2.89e12
  },
  MSFT: {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    price: 414.39,
    change: -0.68,
    changePercent: -0.16,
    high: 417.19,
    low: 412.1,
    open: 413.52,
    previousClose: 415.07,
    volume: 21456987,
    updatedAt: new Date().toISOString(),
    marketCap: 3.08e12
  },
  GOOGL: {
    symbol: 'GOOGL',
    name: 'Alphabet Inc. Class A',
    price: 155.74,
    change: 2.17,
    changePercent: 1.41,
    high: 156.92,
    low: 153.2,
    open: 154.12,
    previousClose: 153.57,
    volume: 32458791,
    updatedAt: new Date().toISOString(),
    marketCap: 1.94e12
  },
  AMZN: {
    symbol: 'AMZN',
    name: 'Amazon.com Inc.',
    price: 178.02,
    change: -0.82,
    changePercent: -0.46,
    high: 179.53,
    low: 176.78,
    open: 178.33,
    previousClose: 178.84,
    volume: 28215499,
    updatedAt: new Date().toISOString(),
    marketCap: 1.84e12
  },
  NVDA: {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    price: 929.15,
    change: 11.56,
    changePercent: 1.26,
    high: 936.8,
    low: 912.4,
    open: 917.62,
    previousClose: 917.59,
    volume: 18956321,
    updatedAt: new Date().toISOString(),
    marketCap: 2.29e12
  },
  TSLA: {
    symbol: 'TSLA',
    name: 'Tesla Inc.',
    price: 212.26,
    change: 5.68,
    changePercent: 2.75,
    high: 214.9,
    low: 205.11,
    open: 206.54,
    previousClose: 206.58,
    volume: 46874211,
    updatedAt: new Date().toISOString(),
    marketCap: 0.67e12
  },
  META: {
    symbol: 'META',
    name: 'Meta Platforms Inc.',
    price: 501.69,
    change: -3.14,
    changePercent: -0.62,
    high: 509.2,
    low: 498.5,
    open: 505,
    previousClose: 504.83,
    volume: 15874231,
    updatedAt: new Date().toISOString(),
    marketCap: 1.29e12
  },
  NFLX: {
    symbol: 'NFLX',
    name: 'Netflix Inc.',
    price: 614.42,
    change: 8.37,
    changePercent: 1.38,
    high: 618.5,
    low: 601.1,
    open: 605.5,
    previousClose: 606.05,
    volume: 7845123,
    updatedAt: new Date().toISOString(),
    marketCap: 0.27e12
  },
  SHOP: {
    symbol: 'SHOP',
    name: 'Shopify Inc.',
    price: 78.55,
    change: 0.94,
    changePercent: 1.21,
    high: 79.2,
    low: 76.89,
    open: 77.06,
    previousClose: 77.61,
    volume: 9546211,
    updatedAt: new Date().toISOString(),
    marketCap: 0.10e12
  },
  AMD: {
    symbol: 'AMD',
    name: 'Advanced Micro Devices',
    price: 167.41,
    change: 2.08,
    changePercent: 1.26,
    high: 168.9,
    low: 162.4,
    open: 164.12,
    previousClose: 165.33,
    volume: 38412556,
    updatedAt: new Date().toISOString(),
    marketCap: 0.27e12
  },
  JPM: {
    symbol: 'JPM',
    name: 'JPMorgan Chase & Co.',
    price: 197.84,
    change: -0.14,
    changePercent: -0.07,
    high: 199.1,
    low: 196.02,
    open: 197.1,
    previousClose: 197.98,
    volume: 9065321,
    updatedAt: new Date().toISOString(),
    marketCap: 0.57e12
  },
  V: {
    symbol: 'V',
    name: 'Visa Inc.',
    price: 273.65,
    change: 1.32,
    changePercent: 0.48,
    high: 274.98,
    low: 270.7,
    open: 271.86,
    previousClose: 272.33,
    volume: 6421587,
    updatedAt: new Date().toISOString(),
    marketCap: 0.51e12
  },
  MA: {
    symbol: 'MA',
    name: 'Mastercard Incorporated',
    price: 449.28,
    change: 1.74,
    changePercent: 0.39,
    high: 451.1,
    low: 444.2,
    open: 446.03,
    previousClose: 447.54,
    volume: 3124578,
    updatedAt: new Date().toISOString(),
    marketCap: 0.42e12
  },
  BAC: {
    symbol: 'BAC',
    name: 'Bank of America Corp',
    price: 38.76,
    change: -0.22,
    changePercent: -0.56,
    high: 39.1,
    low: 38.4,
    open: 38.92,
    previousClose: 38.98,
    volume: 50874213,
    updatedAt: new Date().toISOString(),
    marketCap: 0.30e12
  },
  UBER: {
    symbol: 'UBER',
    name: 'Uber Technologies Inc.',
    price: 68.32,
    change: 1.21,
    changePercent: 1.8,
    high: 69.1,
    low: 66.45,
    open: 66.84,
    previousClose: 67.11,
    volume: 19245874,
    updatedAt: new Date().toISOString(),
    marketCap: 0.14e12
  }
};

export const TRENDING_MOVERS: TrendItem[] = [
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 212.26, changePercent: 2.75, volume: 46874211 },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 929.15, changePercent: 1.26, volume: 18956321 },
  { symbol: 'AMD', name: 'Advanced Micro Devices', price: 167.41, changePercent: 1.26, volume: 38412556 },
  { symbol: 'SHOP', name: 'Shopify Inc.', price: 78.55, changePercent: 1.21, volume: 9546211 },
  { symbol: 'UBER', name: 'Uber Technologies Inc.', price: 68.32, changePercent: 1.8, volume: 19245874 }
];

export const generateChartSeries = (symbol: string, timeframe: string): ChartPoint[] => {
  const now = Date.now();
  const intervals: Record<string, number> = {
    '1D': 30 * 60 * 1000,
    '1W': 3 * 60 * 60 * 1000,
    '1M': 24 * 60 * 60 * 1000,
    '3M': 3 * 24 * 60 * 60 * 1000,
    '1Y': 7 * 24 * 60 * 60 * 1000
  };

  const points = [] as ChartPoint[];
  const totalPoints = timeframe === '1D' ? 26 : timeframe === '1W' ? 48 : timeframe === '1M' ? 30 : timeframe === '3M' ? 32 : 52;
  const basePrice = QUOTE_SEED[symbol]?.price ?? 100;
  let lastPrice = basePrice;

  for (let i = totalPoints - 1; i >= 0; i--) {
    const timestamp = now - i * intervals[timeframe];
    const drift = (Math.sin(i / 3) + Math.cos(i / 5)) * (basePrice * 0.0015);
    const randomShock = (Math.random() - 0.5) * basePrice * 0.01;
    const price = Math.max(5, lastPrice + drift + randomShock);
    const volume = Math.round(Math.random() * 1_500_000 + 250_000);
    points.push({
      timestamp,
      price,
      volume,
      sma20: 0,
      sma50: 0
    });
    lastPrice = price;
  }

  // compute SMA values
  points.forEach((point, idx) => {
    const sma20Window = points.slice(Math.max(0, idx - 19), idx + 1);
    const sma50Window = points.slice(Math.max(0, idx - 49), idx + 1);
    point.sma20 = sma20Window.reduce((acc, cur) => acc + cur.price, 0) / sma20Window.length;
    point.sma50 = sma50Window.reduce((acc, cur) => acc + cur.price, 0) / sma50Window.length;
  });

  return points;
};

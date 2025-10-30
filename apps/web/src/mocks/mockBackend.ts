import { INITIAL_WATCHLISTS, QUOTE_SEED, SYMBOL_DIRECTORY, TRENDING_MOVERS, generateChartSeries } from './data';
import type { QuoteTile, Timeframe, UserPreferences, Watchlist } from '@/types';

type Listener = (quote: QuoteTile) => void;

const STORAGE_KEYS = {
  watchlists: 'md.watchlists',
  preferences: 'md.preferences'
};

const DEFAULT_PREFERENCES: UserPreferences = {
  defaultTimeframe: '1D',
  favoriteMetrics: ['marketCap', 'volume', 'peRatio'],
  defaultWatchlistId: INITIAL_WATCHLISTS[0]?.id ?? null
};

const clone = <T>(value: T): T => structuredClone ? structuredClone(value) : JSON.parse(JSON.stringify(value));

class MockMarketBackend {
  private watchlists: Watchlist[] = clone(INITIAL_WATCHLISTS);
  private preferences: UserPreferences = { ...DEFAULT_PREFERENCES };
  private quotes: Map<string, QuoteTile> = new Map(Object.entries(clone(QUOTE_SEED)));
  private listeners: Map<string, Set<Listener>> = new Map();
  private intervalId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.hydrate();
    this.ensureDefaults();
    this.startStreaming();
  }

  public snapshot() {
    return {
      watchlists: clone(this.watchlists),
      preferences: clone(this.preferences),
      quotes: Array.from(this.quotes.values()).map((quote) => clone(quote))
    };
  }

  public subscribe(symbol: string, listener: Listener): () => void {
    const set = this.listeners.get(symbol) ?? new Set();
    set.add(listener);
    this.listeners.set(symbol, set);
    const initial = this.quotes.get(symbol);
    if (initial) {
      listener(clone(initial));
    }
    return () => {
      const current = this.listeners.get(symbol);
      if (!current) return;
      current.delete(listener);
      if (current.size === 0) {
        this.listeners.delete(symbol);
      }
    };
  }

  public async handleFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const method = (init?.method ?? (typeof input === 'string' ? 'GET' : input instanceof Request ? input.method : 'GET')).toUpperCase();
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input instanceof Request ? input.url : String(input);
    const parsed = new URL(url, 'http://localhost');

    try {
      let body: any = undefined;
      if (init?.body) {
        body = typeof init.body === 'string' ? JSON.parse(init.body) : init.body;
      }

      const data = await this.route(parsed, method, body);
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (error: any) {
      return new Response(JSON.stringify({ message: error?.message ?? 'Unknown error' }), {
        status: error?.status ?? 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }

  private async route(url: URL, method: string, body: any) {
    const [_, api, resource, ...rest] = url.pathname.split('/');
    switch (resource) {
      case 'watchlists':
        return this.handleWatchlists(method, rest, body);
      case 'symbols':
        if (rest[0] === 'search') {
          return this.searchSymbols(url.searchParams.get('q') ?? '');
        }
        break;
      case 'trending':
        if (method === 'GET') {
          return TRENDING_MOVERS;
        }
        break;
      case 'preferences':
        if (method === 'GET') {
          return this.preferences;
        }
        if (method === 'PATCH') {
          this.preferences = { ...this.preferences, ...body };
          this.persist();
          return this.preferences;
        }
        break;
      case 'quotes':
        if (method === 'GET') {
          const symbols = url.searchParams.get('symbols')?.split(',') ?? [];
          return symbols
            .map((symbol) => this.quotes.get(symbol))
            .filter(Boolean)
            .map((quote) => clone(quote as QuoteTile));
        }
        break;
      case 'charts':
        if (method === 'GET') {
          const symbol = rest[0];
          const timeframe = (url.searchParams.get('timeframe') ?? '1D') as Timeframe;
          return generateChartSeries(symbol, timeframe);
        }
        break;
      default:
        break;
    }

    throw Object.assign(new Error(`Unsupported route: ${url.pathname}`), { status: 404 });
  }

  private handleWatchlists(method: string, rest: string[], body: any) {
    if (rest.length === 0) {
      if (method === 'GET') {
        return this.watchlists;
      }
      if (method === 'POST') {
        const newWatchlist: Watchlist = {
          id:
            body?.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-') ?? `wl-${Math.random().toString(36).slice(2, 10)}`,
          name: body?.name ?? 'New Watchlist',
          symbols: []
        };
        this.watchlists = [...this.watchlists, newWatchlist];
        this.persist();
        return newWatchlist;
      }
    } else {
      const [watchlistId, subresource, symbol] = rest;
      const watchlistIndex = this.watchlists.findIndex((w) => w.id === watchlistId);
      if (watchlistIndex === -1) {
        throw Object.assign(new Error('Watchlist not found'), { status: 404 });
      }

      if (!subresource) {
        if (method === 'PATCH') {
          this.watchlists[watchlistIndex] = { ...this.watchlists[watchlistIndex], ...body };
          this.persist();
          return this.watchlists[watchlistIndex];
        }
        if (method === 'DELETE') {
          const removed = this.watchlists.splice(watchlistIndex, 1);
          this.persist();
          return removed[0];
        }
      }

      if (subresource === 'symbols') {
        if (method === 'POST') {
          const newSymbol: string = body?.symbol;
          if (!newSymbol) {
            throw Object.assign(new Error('Symbol is required'), { status: 400 });
          }
          this.watchlists[watchlistIndex] = {
            ...this.watchlists[watchlistIndex],
            symbols: Array.from(new Set([...this.watchlists[watchlistIndex].symbols, newSymbol]))
          };
          this.ensureQuote(newSymbol);
          this.persist();
          return this.watchlists[watchlistIndex];
        }

        if (method === 'DELETE' && symbol) {
          this.watchlists[watchlistIndex] = {
            ...this.watchlists[watchlistIndex],
            symbols: this.watchlists[watchlistIndex].symbols.filter((item) => item !== symbol)
          };
          this.persist();
          return this.watchlists[watchlistIndex];
        }
      }
    }

    throw Object.assign(new Error('Unsupported watchlist operation'), { status: 405 });
  }

  private searchSymbols(query: string) {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return SYMBOL_DIRECTORY.slice(0, 15);
    return SYMBOL_DIRECTORY.filter((symbol) =>
      symbol.symbol.toLowerCase().includes(normalized) || symbol.name.toLowerCase().includes(normalized)
    ).slice(0, 20);
  }

  private ensureQuote(symbol: string) {
    if (!this.quotes.has(symbol)) {
      const meta = SYMBOL_DIRECTORY.find((item) => item.symbol === symbol);
      const base = QUOTE_SEED[Object.keys(QUOTE_SEED)[0]];
      const randomPrice = base.price * (0.5 + Math.random());
      const seed: QuoteTile = {
        symbol,
        name: meta?.name ?? symbol,
        price: randomPrice,
        change: 0,
        changePercent: 0,
        high: randomPrice * 1.01,
        low: randomPrice * 0.99,
        open: randomPrice,
        previousClose: randomPrice,
        volume: Math.round(Math.random() * 10_000_000),
        updatedAt: new Date().toISOString(),
        marketCap: Math.round(randomPrice * 100_000_000)
      };
      this.quotes.set(symbol, seed);
    }
  }

  private simulateTick() {
    const now = new Date();
    this.quotes.forEach((quote, symbol) => {
      const volatility = Math.max(0.15, Math.random() * 0.65);
      const move = (Math.random() - 0.5) * quote.price * (volatility / 100);
      const newPrice = Math.max(1, quote.price + move);
      const change = newPrice - quote.open;
      const changePercent = (change / quote.open) * 100;
      const updated: QuoteTile = {
        ...quote,
        price: parseFloat(newPrice.toFixed(2)),
        change: parseFloat(change.toFixed(2)),
        changePercent: parseFloat(changePercent.toFixed(2)),
        high: Math.max(quote.high, newPrice),
        low: Math.min(quote.low, newPrice),
        volume: quote.volume + Math.round(Math.random() * 150_000),
        updatedAt: now.toISOString()
      };
      this.quotes.set(symbol, updated);
      this.emit(symbol, updated);
    });
  }

  private emit(symbol: string, quote: QuoteTile) {
    const set = this.listeners.get(symbol);
    if (!set) return;
    set.forEach((listener) => listener(clone(quote)));
  }

  private hydrate() {
    if (typeof window === 'undefined') return;
    const storedWatchlists = window.localStorage.getItem(STORAGE_KEYS.watchlists);
    const storedPreferences = window.localStorage.getItem(STORAGE_KEYS.preferences);
    if (storedWatchlists) {
      try {
        this.watchlists = JSON.parse(storedWatchlists);
      } catch (error) {
        console.warn('[MockBackend] failed to parse stored watchlists', error);
      }
    }
    if (storedPreferences) {
      try {
        this.preferences = { ...DEFAULT_PREFERENCES, ...JSON.parse(storedPreferences) };
      } catch (error) {
        console.warn('[MockBackend] failed to parse stored preferences', error);
      }
    }
  }

  private ensureDefaults() {
    this.watchlists.forEach(({ symbols }) => symbols.forEach((symbol) => this.ensureQuote(symbol)));
  }

  private persist() {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEYS.watchlists, JSON.stringify(this.watchlists));
    window.localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(this.preferences));
  }

  private startStreaming() {
    this.intervalId = setInterval(() => this.simulateTick(), 2200);
  }

  public destroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.listeners.clear();
  }

  public reset() {
    this.watchlists = clone(INITIAL_WATCHLISTS);
    this.preferences = { ...DEFAULT_PREFERENCES };
    this.quotes = new Map(Object.entries(clone(QUOTE_SEED)));
    this.ensureDefaults();
    this.persist();
  }
}

let backend: MockMarketBackend | null = null;

export const getMockBackend = () => backend;
export const resetMockBackend = () => {
  backend?.reset();
  return backend;
};

export const initializeMockBackend = (): MockMarketBackend => {
  if (backend) return backend;

  backend = new MockMarketBackend();
  const originalFetch = globalThis.fetch.bind(globalThis);

  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof Request ? input.url : input instanceof URL ? input.toString() : String(input);
    if (url.startsWith('/api/')) {
      return backend!.handleFetch(url, init);
    }
    if (url.includes('://')) {
      const parsed = new URL(url);
      if (parsed.pathname.startsWith('/api/')) {
        const proxiedUrl = new URL(parsed.pathname + parsed.search, 'http://localhost');
        return backend!.handleFetch(proxiedUrl, init);
      }
    }
    return originalFetch(input as any, init);
  };

  Object.assign(window, {
    __mockMarketBackend: backend
  });

  return backend;
};

declare global {
  interface Window {
    __mockMarketBackend?: MockMarketBackend;
  }
}

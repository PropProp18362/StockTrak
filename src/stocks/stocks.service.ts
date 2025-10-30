import { Injectable, NotFoundException } from '@nestjs/common';
import { StockQuoteDto } from './dto/stock-quote.dto';
import { StockSummaryDto } from './dto/stock-summary.dto';
import { WatchlistDto } from './dto/watchlist.dto';
import { StockQuote } from './interfaces/stock-quote.interface';

interface WatchlistConfig {
  id: string;
  name: string;
  symbols: string[];
}

@Injectable()
export class StocksService {
  private readonly stocks = new Map<string, StockQuote>();
  private readonly watchlists = new Map<string, WatchlistConfig>();

  constructor() {
    const seedStocks: StockQuote[] = [
      {
        symbol: 'AAPL',
        companyName: 'Apple Inc.',
        lastPrice: 182.32,
        open: 181.2,
        high: 183.1,
        low: 179.95,
        previousClose: 180.5,
        volume: 51234900,
        updatedAt: new Date()
      },
      {
        symbol: 'GOOG',
        companyName: 'Alphabet Inc.',
        lastPrice: 135.78,
        open: 134.1,
        high: 136.42,
        low: 133.87,
        previousClose: 133.92,
        volume: 22123890,
        updatedAt: new Date()
      },
      {
        symbol: 'TSLA',
        companyName: 'Tesla, Inc.',
        lastPrice: 252.66,
        open: 250.4,
        high: 255.98,
        low: 248.27,
        previousClose: 249.18,
        volume: 42219000,
        updatedAt: new Date()
      },
      {
        symbol: 'MSFT',
        companyName: 'Microsoft Corporation',
        lastPrice: 329.19,
        open: 327.5,
        high: 331.4,
        low: 325.1,
        previousClose: 326.79,
        volume: 29333400,
        updatedAt: new Date()
      }
    ];

    seedStocks.forEach((stock) => this.stocks.set(stock.symbol, { ...stock }));

    const defaultWatchlist: WatchlistConfig = {
      id: 'default',
      name: 'Tech Leaders',
      symbols: ['AAPL', 'GOOG', 'MSFT', 'TSLA']
    };

    const growthWatchlist: WatchlistConfig = {
      id: 'growth',
      name: 'Growth Focus',
      symbols: ['TSLA', 'AAPL']
    };

    [defaultWatchlist, growthWatchlist].forEach((list) => this.watchlists.set(list.id, list));
  }

  getSymbols(): string[] {
    return Array.from(this.stocks.keys());
  }

  getWatchlists(): WatchlistConfig[] {
    return Array.from(this.watchlists.values());
  }

  getWatchlistSymbols(watchlistId: string): string[] {
    const watchlist = this.watchlists.get(watchlistId);
    if (!watchlist) {
      throw new NotFoundException(`Watchlist ${watchlistId} was not found`);
    }
    return [...watchlist.symbols];
  }

  getWatchlist(id = 'default'): WatchlistDto {
    const config = this.watchlists.get(id);
    if (!config) {
      throw new NotFoundException(`Watchlist ${id} was not found`);
    }

    const quotes = config.symbols.map((symbol) => this.getQuoteDto(symbol));
    return {
      id: config.id,
      name: config.name,
      quotes
    };
  }

  findSummary(symbol: string): StockSummaryDto {
    const stock = this.getStockOrFail(symbol);
    return this.toSummaryDto(stock);
  }

  getQuote(symbol: string): StockQuote {
    return this.getStockOrFail(symbol);
  }

  getQuoteDto(symbol: string): StockQuoteDto {
    const stock = this.getStockOrFail(symbol);
    return this.toQuoteDto(stock);
  }

  applyQuoteUpdate(symbol: string, lastPrice: number, volumeDelta = 0): StockQuote {
    const stock = this.getStockOrFail(symbol);
    const normalizedPrice = Number(lastPrice.toFixed(2));
    stock.lastPrice = normalizedPrice;
    stock.high = Math.max(stock.high, normalizedPrice);
    stock.low = Math.min(stock.low, normalizedPrice);
    stock.volume = Math.max(0, stock.volume + volumeDelta);
    stock.updatedAt = new Date();
    this.stocks.set(symbol, stock);
    return { ...stock };
  }

  mutateRandomQuote(): StockQuote {
    const symbols = this.getSymbols();
    const symbol = symbols[Math.floor(Math.random() * symbols.length)];
    const stock = this.getStockOrFail(symbol);
    const baseline = stock.lastPrice;
    const delta = this.randomBetween(-1.25, 1.35);
    const nextPrice = Math.max(stock.previousClose * 0.8, baseline + delta);
    return this.applyQuoteUpdate(symbol, nextPrice, Math.floor(Math.random() * 5000));
  }

  private getStockOrFail(symbol: string): StockQuote {
    const normalized = symbol.toUpperCase();
    const stock = this.stocks.get(normalized);
    if (!stock) {
      throw new NotFoundException(`Stock ${normalized} was not found`);
    }
    return stock;
  }

  private toQuoteDto(stock: StockQuote): StockQuoteDto {
    const change = Number((stock.lastPrice - stock.previousClose).toFixed(2));
    const changePercent = Number(((change / stock.previousClose) * 100).toFixed(2));
    return {
      symbol: stock.symbol,
      lastPrice: Number(stock.lastPrice.toFixed(2)),
      change,
      changePercent,
      updatedAt: stock.updatedAt.toISOString()
    };
  }

  private toSummaryDto(stock: StockQuote): StockSummaryDto {
    const quote = this.toQuoteDto(stock);
    return {
      ...quote,
      companyName: stock.companyName,
      open: Number(stock.open.toFixed(2)),
      high: Number(stock.high.toFixed(2)),
      low: Number(stock.low.toFixed(2)),
      previousClose: Number(stock.previousClose.toFixed(2)),
      volume: stock.volume
    };
  }

  private randomBetween(min: number, max: number): number {
    return Math.random() * (max - min) + min;
  }
}

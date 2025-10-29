import { Inject, Injectable, Logger } from "@nestjs/common";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import type { Cache } from "cache-manager";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { DateTime } from "luxon";
import { StocksRepository } from "../stocks/stocks.repository";
import type { MarketDataProvider } from "./providers/market-data.provider";
import type { MarketDataConfig } from "./market-data.config";
import { MARKET_DATA_CONFIG } from "./market-data.config";
import type { IngestSymbolOptions, MarketDataIngestionSummary, ProviderMetadata, ProviderQuote } from "./market-data.types";
import { MarketDataEvents } from "./market-data.events";
import { DataProviderStatusRepository } from "./data-provider-status.repository";
import { MARKET_DATA_PROVIDER } from "./market-data.tokens";

function roundPrice(value: number | null | undefined): number | null {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return null;
  }

  return Number.parseFloat(value.toFixed(4));
}

function normalizeCurrency(currency: string | undefined): string {
  if (!currency) {
    return "USD";
  }

  return currency.trim().toUpperCase();
}

function normalizeSymbol(symbol: string): string {
  return symbol.trim().toUpperCase();
}

@Injectable()
export class MarketDataService {
  private readonly logger = new Logger(MarketDataService.name);

  constructor(
    private readonly stocksRepository: StocksRepository,
    private readonly statusRepository: DataProviderStatusRepository,
    @Inject(MARKET_DATA_PROVIDER) private readonly provider: MarketDataProvider,
    @Inject(MARKET_DATA_CONFIG) private readonly config: MarketDataConfig,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    private readonly events: EventEmitter2
  ) {}

  async ingestSymbol(symbol: string, options: IngestSymbolOptions = {}): Promise<MarketDataIngestionSummary> {
    const normalizedSymbol = normalizeSymbol(symbol);
    const cacheKey = this.cacheKey(normalizedSymbol);

    if (!options.force) {
      const cached = await this.cache.get<MarketDataIngestionSummary>(cacheKey);
      if (cached) {
        return { ...cached, fromCache: true };
      }
    }

    const attempts = Math.max(1, Math.floor(this.config.retryAttempts));
    const baseDelay = Math.max(0, Math.floor(this.config.retryBaseDelayMs));

    let lastError: unknown;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try {
        const result = await this.performIngestion(normalizedSymbol, options);
        await this.cache.set(cacheKey, { ...result, fromCache: false }, this.config.cacheTtlSeconds);
        return result;
      } catch (error) {
        lastError = error;
        if (attempt === attempts) {
          break;
        }

        const delay = baseDelay * 2 ** (attempt - 1);
        if (delay > 0) {
          await this.sleep(delay);
        }
      }
    }

    throw lastError instanceof Error ? lastError : new Error("Market data ingestion failed");
  }

  private async performIngestion(symbol: string, options: IngestSymbolOptions): Promise<MarketDataIngestionSummary> {
    const startedAt = Date.now();

    try {
      const metadata = await this.provider.fetchMetadata(symbol);
      const normalizedMetadata = this.normalizeMetadata(metadata);
      const stock = await this.ensureStock(normalizedMetadata);

      const quote = await this.provider.fetchQuote(symbol);
      const normalizedQuote = this.normalizeQuote(quote, normalizedMetadata);
      const storedQuote = await this.stocksRepository.recordIntradayQuote(stock.id, {
        timestamp: normalizedQuote.timestamp,
        price: normalizedQuote.price,
        open: normalizedQuote.open,
        high: normalizedQuote.high,
        low: normalizedQuote.low,
        volume: normalizedQuote.volume
      });

      let historicalPoints = 0;
      if (options.includeHistorical ?? true) {
        historicalPoints = await this.backfillHistorical(stock.id, symbol, normalizedMetadata, options);
      }

      await this.statusRepository.markOnline(this.provider.name, Date.now() - startedAt, {
        symbol,
        lastQuoteAt: storedQuote.timestamp
      });

      this.events.emit(MarketDataEvents.QuoteIngested, {
        symbol,
        stock,
        quote: storedQuote,
        metadata: normalizedMetadata
      });

      if (historicalPoints > 0) {
        this.events.emit(MarketDataEvents.HistoricalBackfilled, {
          symbol,
          stock,
          candles: historicalPoints,
          metadata: normalizedMetadata
        });
      }

      return {
        stock,
        quote: storedQuote,
        metadata: normalizedMetadata,
        historicalPoints,
        fromCache: false,
        ingestedAt: new Date().toISOString()
      };
    } catch (error) {
      const latency = Date.now() - startedAt;
      const failureMetadata = {
        symbol,
        attemptCompletedAt: new Date().toISOString()
      };

      await this.statusRepository.markFailure(this.provider.name, error as Error, latency, failureMetadata);
      this.logger.error(`Failed to ingest market data for ${symbol}: ${(error as Error).message}`);
      throw error;
    }
  }

  private async ensureStock(metadata: ProviderMetadata) {
    const symbol = normalizeSymbol(metadata.symbol);
    const existing = await this.stocksRepository.findBySymbol(symbol);
    if (existing) {
      return existing;
    }

    return this.stocksRepository.createStock({
      symbol,
      name: metadata.name,
      exchange: metadata.exchange,
      currency: normalizeCurrency(metadata.currency),
      sector: metadata.sector ?? null,
      industry: metadata.industry ?? null,
      description: metadata.description ?? null,
      isActive: metadata.isActive ?? true
    });
  }

  private normalizeMetadata(metadata: ProviderMetadata): ProviderMetadata {
    return {
      ...metadata,
      symbol: normalizeSymbol(metadata.symbol),
      currency: normalizeCurrency(metadata.currency),
      timezone: metadata.timezone ?? "UTC",
      name: metadata.name,
      exchange: metadata.exchange,
      sector: metadata.sector ?? null,
      industry: metadata.industry ?? null,
      description: metadata.description ?? null,
      isActive: metadata.isActive ?? true,
      locale: metadata.locale ?? null,
      additional: metadata.additional ?? null
    };
  }

  private normalizeQuote(quote: ProviderQuote, metadata: ProviderMetadata) {
    const timezone = metadata.timezone ?? "UTC";
    const parsed = DateTime.fromISO(quote.timestamp, { setZone: true });
    const timestamp = parsed.isValid
      ? parsed.setZone(timezone, { keepLocalTime: false }).toUTC()
      : DateTime.utc();

    return {
      symbol: normalizeSymbol(metadata.symbol),
      timestamp: timestamp.toISO() ?? new Date().toISOString(),
      price: roundPrice(quote.price) ?? 0,
      open: roundPrice(quote.open ?? null),
      high: roundPrice(quote.high ?? null),
      low: roundPrice(quote.low ?? null),
      volume: quote.volume ?? null,
      currency: normalizeCurrency(metadata.currency)
    };
  }

  private async backfillHistorical(
    stockId: string,
    symbol: string,
    metadata: ProviderMetadata,
    options: IngestSymbolOptions
  ): Promise<number> {
    const lookback = options.lookbackDays ?? this.config.backfillLookbackDays;
    if (lookback <= 0) {
      return 0;
    }

    const to = DateTime.utc();
    const from = to.minus({ days: lookback });

    const candles = await this.provider.fetchHistorical(symbol, {
      from: from.toJSDate(),
      to: to.toJSDate(),
      resolution: "1day"
    });

    if (!candles.length) {
      return 0;
    }

    let count = 0;
    for (const candle of candles) {
      const parsed = DateTime.fromISO(candle.timestamp, { setZone: true });
      const dt = (parsed.isValid ? parsed.setZone(metadata.timezone ?? "UTC", { keepLocalTime: false }) : DateTime.utc()).startOf("day").toUTC();
      try {
        await this.stocksRepository.upsertHistoricalPrice(stockId, {
          date: dt.toISO() ?? new Date().toISOString(),
          open: roundPrice(candle.open) ?? 0,
          high: roundPrice(candle.high) ?? 0,
          low: roundPrice(candle.low) ?? 0,
          close: roundPrice(candle.close) ?? 0,
          volume: candle.volume ?? null
        });
        count += 1;
      } catch (error) {
        this.logger.warn(`Failed to persist historical candle for ${symbol}: ${(error as Error).message}`);
      }
    }

    return count;
  }

  private cacheKey(symbol: string): string {
    return `market-data:${this.provider.name}:${symbol}`;
  }

  private async sleep(delayMs: number): Promise<void> {
    if (delayMs <= 0) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
}

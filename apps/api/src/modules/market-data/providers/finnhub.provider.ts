import { HttpService } from "@nestjs/axios";
import { Injectable, Logger } from "@nestjs/common";
import { lastValueFrom } from "rxjs";
import { DateTime } from "luxon";
import type { MarketDataProvider } from "./market-data.provider";
import { ProviderResponseError, RateLimitExceededError } from "./market-data.provider";
import { DataProviderName } from "@acme/types";
import type { FetchHistoricalOptions, ProviderCandle, ProviderMetadata, ProviderQuote } from "../market-data.types";
import type { MarketDataConfig } from "../market-data.config";

interface FinnhubQuoteResponse {
  c: number;
  h: number;
  l: number;
  o: number;
  pc: number;
  t: number;
  v: number;
}

interface FinnhubCandleResponse {
  c: number[];
  h: number[];
  l: number[];
  o: number[];
  s: "ok" | "no_data";
  t: number[];
  v: number[];
}

interface FinnhubProfileResponse {
  ticker: string;
  name: string;
  exchange: string;
  currency: string;
  ipo?: string;
  marketCapitalization?: number;
  shareOutstanding?: number;
  logo?: string;
  weburl?: string;
  finnhubIndustry?: string;
  country?: string;
  phone?: string;
}

function mapResolution(resolution: FetchHistoricalOptions["resolution"]): "1" | "5" | "15" | "30" | "60" | "D" {
  switch (resolution) {
    case "1min":
      return "1";
    case "5min":
      return "5";
    case "15min":
      return "15";
    case "30min":
      return "30";
    case "1hour":
      return "60";
    default:
      return "D";
  }
}

@Injectable()
export class FinnhubMarketDataProvider implements MarketDataProvider {
  readonly name = DataProviderName.FINNHUB;
  private readonly logger = new Logger(FinnhubMarketDataProvider.name);

  constructor(private readonly http: HttpService, private readonly config: MarketDataConfig) {}

  async fetchQuote(symbol: string): Promise<ProviderQuote> {
    const data = await this.request<FinnhubQuoteResponse>("/quote", symbol);

    if (!data || typeof data.c !== "number" || data.c <= 0) {
      throw new ProviderResponseError(`Finnhub returned an invalid quote response for ${symbol}`);
    }

    const timestamp = data.t ? DateTime.fromSeconds(data.t, { zone: "utc" }) : DateTime.utc();

    return {
      symbol,
      price: data.c,
      open: data.o ?? null,
      high: data.h ?? null,
      low: data.l ?? null,
      volume: data.v ?? null,
      currency: "USD",
      timestamp: timestamp.toUTC().toISO() ?? new Date().toISOString()
    };
  }

  async fetchMetadata(symbol: string): Promise<ProviderMetadata> {
    const profile = await this.request<FinnhubProfileResponse>("/stock/profile2", symbol);

    if (!profile || !profile.ticker || !profile.name || !profile.exchange || !profile.currency) {
      throw new ProviderResponseError(`Finnhub profile data incomplete for ${symbol}`);
    }

    return {
      symbol: profile.ticker.toUpperCase(),
      name: profile.name,
      exchange: profile.exchange,
      currency: profile.currency,
      timezone: "UTC",
      sector: profile.finnhubIndustry ?? null,
      industry: profile.finnhubIndustry ?? null,
      description: profile.weburl ?? null,
      locale: profile.country ?? null,
      additional: {
        ipo: profile.ipo ?? null,
        marketCapitalization: profile.marketCapitalization ?? null,
        shareOutstanding: profile.shareOutstanding ?? null,
        logo: profile.logo ?? null,
        phone: profile.phone ?? null
      }
    };
  }

  async fetchHistorical(symbol: string, options: FetchHistoricalOptions): Promise<ProviderCandle[]> {
    const params = new URLSearchParams({
      symbol,
      resolution: mapResolution(options.resolution),
      from: Math.floor(options.from.getTime() / 1000).toString(),
      to: Math.floor(options.to.getTime() / 1000).toString()
    });

    const data = await this.request<FinnhubCandleResponse>("/stock/candle", symbol, params);

    if (
      !data ||
      data.s === "no_data" ||
      !Array.isArray(data.t) ||
      !Array.isArray(data.o) ||
      !Array.isArray(data.h) ||
      !Array.isArray(data.l) ||
      !Array.isArray(data.c) ||
      !Array.isArray(data.v)
    ) {
      return [];
    }

    const candles: ProviderCandle[] = [];
    for (let index = 0; index < data.t.length; index += 1) {
      const ts = data.t[index];
      const open = data.o[index];
      const high = data.h[index];
      const low = data.l[index];
      const close = data.c[index];
      const volume = data.v[index];

      if (typeof ts !== "number" || typeof open !== "number" || typeof high !== "number" || typeof low !== "number" || typeof close !== "number") {
        continue;
      }

      candles.push({
        symbol,
        open,
        high,
        low,
        close,
        volume: typeof volume === "number" ? volume : null,
        currency: "USD",
        timestamp: DateTime.fromSeconds(ts, { zone: "utc" }).toUTC().toISO() ?? new Date().toISOString()
      });
    }

    return candles;
  }

  private async request<T>(path: string, symbol: string, params?: URLSearchParams): Promise<T> {
    if (!this.config.finnhubApiKey) {
      throw new ProviderResponseError("Finnhub API key is not configured");
    }

    const searchParams = params ?? new URLSearchParams();
    searchParams.set("symbol", symbol);
    searchParams.set("token", this.config.finnhubApiKey);

    try {
      const response = await lastValueFrom(
        this.http.get<T>(`${this.config.finnhubBaseUrl}${path}`, {
          params: Object.fromEntries(searchParams.entries())
        })
      );

      return response.data;
    } catch (error) {
      if (typeof error === "object" && error !== null && "response" in error) {
        const status = (error as { response?: { status?: number; statusText?: string } }).response?.status;
        if (status === 429) {
          throw new RateLimitExceededError("Finnhub rate limit exceeded");
        }

        const statusText = (error as { response?: { statusText?: string } }).response?.statusText ?? "Unknown error";
        throw new ProviderResponseError(`Finnhub error ${status ?? "unknown"}: ${statusText}`, status);
      }

      this.logger.error(`Unexpected Finnhub error for ${symbol}`, error as Error);
      throw new ProviderResponseError(`Unexpected Finnhub error for ${symbol}`);
    }
  }
}

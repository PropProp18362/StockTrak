import { HttpService } from "@nestjs/axios";
import { Injectable, Logger } from "@nestjs/common";
import { lastValueFrom } from "rxjs";
import { DateTime } from "luxon";
import { DataProviderName } from "@acme/types";
import type { MarketDataProvider } from "./market-data.provider";
import { ProviderResponseError, RateLimitExceededError } from "./market-data.provider";
import type { MarketDataConfig } from "../market-data.config";
import type { FetchHistoricalOptions, ProviderCandle, ProviderMetadata, ProviderQuote } from "../market-data.types";

interface PolygonLastTradeResponse {
  symbol: string;
  results?: {
    price?: number;
    exchange?: number;
    size?: number;
    cond1?: number;
    timestamp?: number;
  };
}

interface PolygonTickerDetailsResponse {
  results?: {
    ticker?: string;
    name?: string;
    primary_exchange?: string;
    currency_name?: string;
    locale?: string;
    description?: string;
    market?: string;
    sector?: string;
    industry?: string;
    homepage_url?: string;
    total_employees?: number;
    list_date?: string;
    branding?: {
      icon_url?: string;
      logo_url?: string;
    };
    active?: boolean;
  };
}

interface PolygonAggItem {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v?: number;
}

interface PolygonAggsResponse {
  results?: PolygonAggItem[];
}

function mapResolution(resolution: FetchHistoricalOptions["resolution"]): { multiplier: number; timespan: string } {
  switch (resolution) {
    case "1min":
      return { multiplier: 1, timespan: "minute" };
    case "5min":
      return { multiplier: 5, timespan: "minute" };
    case "15min":
      return { multiplier: 15, timespan: "minute" };
    case "30min":
      return { multiplier: 30, timespan: "minute" };
    case "1hour":
      return { multiplier: 1, timespan: "hour" };
    default:
      return { multiplier: 1, timespan: "day" };
  }
}

@Injectable()
export class PolygonMarketDataProvider implements MarketDataProvider {
  readonly name = DataProviderName.POLYGON;
  private readonly logger = new Logger(PolygonMarketDataProvider.name);

  constructor(private readonly http: HttpService, private readonly config: MarketDataConfig) {}

  async fetchQuote(symbol: string): Promise<ProviderQuote> {
    const data = await this.request<PolygonLastTradeResponse>(`/v2/last/trade/${encodeURIComponent(symbol)}`);

    const last = data?.results;
    if (!last || typeof last.price !== "number" || last.price <= 0) {
      throw new ProviderResponseError(`Polygon returned an invalid quote response for ${symbol}`);
    }

    const timestamp = last.timestamp ? DateTime.fromMillis(last.timestamp, { zone: "utc" }) : DateTime.utc();

    return {
      symbol,
      price: last.price,
      open: null,
      high: null,
      low: null,
      volume: last.size ?? null,
      currency: "USD",
      timestamp: timestamp.toUTC().toISO() ?? new Date().toISOString()
    };
  }

  async fetchMetadata(symbol: string): Promise<ProviderMetadata> {
    const response = await this.request<PolygonTickerDetailsResponse>(`/v3/reference/tickers/${encodeURIComponent(symbol)}`);
    const result = response?.results;

    if (!result || !result.ticker || !result.name || !result.primary_exchange || !result.currency_name) {
      throw new ProviderResponseError(`Polygon returned incomplete metadata for ${symbol}`);
    }

    return {
      symbol: result.ticker.toUpperCase(),
      name: result.name,
      exchange: result.primary_exchange,
      currency: result.currency_name.toUpperCase(),
      timezone: "UTC",
      sector: result.sector ?? null,
      industry: result.industry ?? null,
      description: result.description ?? null,
      locale: result.locale ?? null,
      isActive: result.active ?? true,
      additional: {
        homepageUrl: result.homepage_url ?? null,
        totalEmployees: result.total_employees ?? null,
        listDate: result.list_date ?? null,
        branding: result.branding ?? null
      }
    };
  }

  async fetchHistorical(symbol: string, options: FetchHistoricalOptions): Promise<ProviderCandle[]> {
    const resolution = mapResolution(options.resolution);
    const fromDate = DateTime.fromJSDate(options.from).toUTC().toISODate();
    const toDate = DateTime.fromJSDate(options.to).toUTC().toISODate();

    const path = `/v2/aggs/ticker/${encodeURIComponent(symbol)}/range/${resolution.multiplier}/${resolution.timespan}/${fromDate}/${toDate}`;
    const response = await this.request<PolygonAggsResponse>(path, { query: { adjusted: "true" } });
    const results = response?.results;

    if (!Array.isArray(results) || results.length === 0) {
      return [];
    }

    return results
      .filter((item) => typeof item.t === "number" && typeof item.o === "number" && typeof item.h === "number" && typeof item.l === "number" && typeof item.c === "number")
      .map<ProviderCandle>((item) => ({
        symbol,
        open: item.o,
        high: item.h,
        low: item.l,
        close: item.c,
        volume: typeof item.v === "number" ? item.v : null,
        currency: "USD",
        timestamp: DateTime.fromMillis(item.t, { zone: "utc" }).toUTC().toISO() ?? new Date().toISOString()
      }));
  }

  private async request<T>(path: string, options?: { query?: Record<string, string> }): Promise<T> {
    if (!this.config.polygonApiKey) {
      throw new ProviderResponseError("Polygon API key is not configured");
    }

    const query: Record<string, string> = {
      apiKey: this.config.polygonApiKey,
      ...(options?.query ?? {})
    };

    try {
      const response = await lastValueFrom(
        this.http.get<T>(`${this.config.polygonBaseUrl}${path}`, {
          params: query
        })
      );

      return response.data;
    } catch (error) {
      if (typeof error === "object" && error !== null && "response" in error) {
        const status = (error as { response?: { status?: number; statusText?: string } }).response?.status;
        if (status === 429) {
          throw new RateLimitExceededError("Polygon rate limit exceeded");
        }

        const statusText = (error as { response?: { statusText?: string } }).response?.statusText ?? "Unknown error";
        throw new ProviderResponseError(`Polygon error ${status ?? "unknown"}: ${statusText}`, status);
      }

      this.logger.error(`Unexpected Polygon error for ${path}`, error as Error);
      throw new ProviderResponseError(`Unexpected Polygon error for ${path}`);
    }
  }
}

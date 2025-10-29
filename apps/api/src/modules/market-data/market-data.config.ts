import { DataProviderName } from "@acme/types";

export interface MarketDataConfig {
  provider: DataProviderName;
  finnhubApiKey?: string;
  finnhubBaseUrl: string;
  polygonApiKey?: string;
  polygonBaseUrl: string;
  symbols: string[];
  cacheTtlSeconds: number;
  scheduler: {
    enabled: boolean;
    intradayCron: string;
    afterHoursCron: string;
    backfillCron: string;
  };
  manualIngestEnabled: boolean;
  manualIngestToken?: string;
  retryBaseDelayMs: number;
  retryAttempts: number;
  maxFailureBeforeOffline: number;
  backfillLookbackDays: number;
}

export const MARKET_DATA_CONFIG = Symbol("MARKET_DATA_CONFIG");

function readEnv(key: string): string | undefined {
  if (typeof process === "undefined" || typeof process.env === "undefined") {
    return undefined;
  }

  const value = process.env[key];
  return value && value.length > 0 ? value : undefined;
}

function readBoolean(key: string, fallback: boolean): boolean {
  const value = readEnv(key);
  if (!value) {
    return fallback;
  }

  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

function readNumber(key: string, fallback: number): number {
  const value = readEnv(key);
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readList(key: string, fallback: string[]): string[] {
  const value = readEnv(key);
  if (!value) {
    return fallback;
  }

  return value
    .split(",")
    .map((item) => item.trim().toUpperCase())
    .filter((item) => item.length > 0);
}

export function marketDataConfig(): MarketDataConfig {
  const providerKey = readEnv("MARKET_DATA_PROVIDER") ?? DataProviderName.FINNHUB;
  const provider = Object.values(DataProviderName).includes(providerKey as DataProviderName)
    ? (providerKey as DataProviderName)
    : DataProviderName.FINNHUB;

  return {
    provider,
    finnhubApiKey: readEnv("FINNHUB_API_KEY"),
    finnhubBaseUrl: readEnv("FINNHUB_BASE_URL") ?? "https://finnhub.io/api/v1",
    polygonApiKey: readEnv("POLYGON_API_KEY"),
    polygonBaseUrl: readEnv("POLYGON_BASE_URL") ?? "https://api.polygon.io",
    symbols: readList("MARKET_DATA_SYMBOLS", ["AAPL", "MSFT", "TSLA"]),
    cacheTtlSeconds: readNumber("MARKET_DATA_CACHE_TTL_SECONDS", 30),
    scheduler: {
      enabled: readBoolean("MARKET_DATA_SCHEDULER_ENABLED", true),
      intradayCron: readEnv("MARKET_DATA_INTRADAY_CRON") ?? "*/5 * * * *",
      afterHoursCron: readEnv("MARKET_DATA_AFTER_HOURS_CRON") ?? "0 1 * * *",
      backfillCron: readEnv("MARKET_DATA_BACKFILL_CRON") ?? "30 2 * * 1"
    },
    manualIngestEnabled: readBoolean("MARKET_DATA_MANUAL_INGEST_ENABLED", false),
    manualIngestToken: readEnv("MARKET_DATA_MANUAL_INGEST_TOKEN"),
    retryBaseDelayMs: readNumber("MARKET_DATA_RETRY_BASE_DELAY_MS", 200),
    retryAttempts: readNumber("MARKET_DATA_MAX_RETRY_ATTEMPTS", 3),
    maxFailureBeforeOffline: 5,
    backfillLookbackDays: readNumber("MARKET_DATA_BACKFILL_LOOKBACK_DAYS", 30)
  };
}

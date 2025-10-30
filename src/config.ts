import { config as loadEnv } from 'dotenv';

loadEnv();

export const FINNHUB_API_URL =
  process.env.FINNHUB_API_URL ?? 'https://finnhub.io/api/v1/calendar/ipo';
export const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY ?? '';

export const DATABASE_PATH = process.env.IPO_DATABASE_PATH ?? './data/ipo.sqlite';
export const CACHE_TTL_SECONDS = Number.parseInt(
  process.env.IPO_CACHE_TTL_SECONDS ?? '300',
  10
);

export const DAILY_CRON = process.env.IPO_INGESTION_DAILY_CRON ?? '0 8 * * 1-5';
export const INTRADAY_CRON =
  process.env.IPO_INGESTION_INTRADAY_CRON ?? '0 */2 * * 1-5';

export const ENABLE_SCHEDULER =
  process.env.IPO_INGESTION_DISABLE_SCHEDULER !== 'true';

export const DEFAULT_PAGE_SIZE = 25;
export const MAX_PAGE_SIZE = 100;

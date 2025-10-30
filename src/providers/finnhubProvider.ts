import { FINNHUB_API_KEY, FINNHUB_API_URL } from '../config';
import { NormalizedIpoEvent } from '../types';
import { normalizeExchange, parsePriceRange, parseShareCount } from '../utils/parsers';
import { IpoDataProvider, SyncContext } from './ipoDataProvider';

interface FinnhubIpoEvent {
  symbol?: string;
  name?: string;
  company?: string;
  exchange?: string;
  ipoDate?: string;
  date?: string;
  status?: string;
  price?: string;
  currency?: string;
  numberOfShares?: string;
  totalSharesValue?: string;
  industry?: string;
  notes?: string;
  filingDate?: string;
  updated?: string;
  [key: string]: unknown;
}

interface FinnhubResponse {
  ipoCalendar?: FinnhubIpoEvent[];
  data?: FinnhubIpoEvent[];
  events?: FinnhubIpoEvent[];
}

function formatDate(input: Date): string {
  return input.toISOString().slice(0, 10);
}

function addDays(base: Date, days: number): Date {
  const copy = new Date(base.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

function detectCurrency(rawPrice: string | undefined, explicit: string | undefined): string | null {
  if (explicit) {
    return explicit.toUpperCase();
  }
  if (!rawPrice) {
    return null;
  }
  if (rawPrice.includes('$')) {
    return 'USD';
  }
  if (rawPrice.includes('€')) {
    return 'EUR';
  }
  if (rawPrice.includes('£')) {
    return 'GBP';
  }
  return null;
}

function parseDealSize(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) {
    return null;
  }
  if (typeof raw === 'number') {
    return raw;
  }
  const normalized = raw.replace(/USD|\$|\s/gi, '').trim();
  if (!normalized) {
    return null;
  }
  const suffix = normalized.slice(-1).toUpperCase();
  const multiplier = suffix === 'B' ? 1_000_000_000 : suffix === 'M' ? 1_000_000 : suffix === 'K' ? 1_000 : 1;
  const numericPortion = suffix === 'B' || suffix === 'M' || suffix === 'K' ? normalized.slice(0, -1) : normalized;
  const value = Number.parseFloat(numericPortion);
  return Number.isFinite(value) ? value * multiplier : null;
}

const DEFAULT_LOOKAHEAD_DAYS = 120;

export class FinnhubIpoProvider implements IpoDataProvider {
  readonly name = 'finnhub';

  constructor(
    private readonly options: {
      baseUrl?: string;
      apiKey?: string;
      lookaheadDays?: number;
    } = {}
  ) {}

  private get baseUrl(): string {
    return this.options.baseUrl ?? FINNHUB_API_URL;
  }

  private get apiKey(): string {
    return this.options.apiKey ?? FINNHUB_API_KEY;
  }

  private get lookaheadDays(): number {
    return this.options.lookaheadDays ?? DEFAULT_LOOKAHEAD_DAYS;
  }

  async fetchUpcoming(context: SyncContext): Promise<NormalizedIpoEvent[]> {
    const now = context.now;
    const from = formatDate(now);
    const to = formatDate(addDays(now, this.lookaheadDays));

    const url = new URL(this.baseUrl);
    if (!url.searchParams.has('from')) {
      url.searchParams.set('from', from);
    }
    if (!url.searchParams.has('to')) {
      url.searchParams.set('to', to);
    }
    if (this.apiKey) {
      url.searchParams.set('token', this.apiKey);
    }

    const response = await fetch(url, {
      headers: {
        Accept: 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Finnhub API request failed with ${response.status}`);
    }

    const payload = (await response.json()) as FinnhubResponse;
    const events = this.extractEvents(payload);
    const capturedAt = context.now.toISOString();

    return events
      .map((event) => this.normalizeEvent(event, capturedAt))
      .filter((event): event is NormalizedIpoEvent => Boolean(event));
  }

  private extractEvents(payload: FinnhubResponse): FinnhubIpoEvent[] {
    if (Array.isArray(payload.ipoCalendar)) {
      return payload.ipoCalendar;
    }
    if (Array.isArray(payload.events)) {
      return payload.events;
    }
    if (Array.isArray(payload.data)) {
      return payload.data;
    }
    return [];
  }

  private normalizeEvent(
    raw: FinnhubIpoEvent,
    timestamp: string
  ): NormalizedIpoEvent | null {
    const symbol = (raw.symbol ?? '').trim();
    const companyName = (raw.name ?? raw.company ?? '').trim();

    if (!symbol && !companyName) {
      return null;
    }

    const listingDate = raw.ipoDate ?? raw.date ?? null;
    const sourceId = raw.id
      ? String(raw.id)
      : [symbol || companyName, listingDate ?? raw.filingDate ?? raw.status ?? 'pending']
          .filter(Boolean)
          .join('-')
          .toUpperCase();

    const { min: priceMin, max: priceMax } = parsePriceRange(raw.price as string | undefined);
    const shareCount = parseShareCount(raw.numberOfShares as string | undefined);
    const expectedDealSize = parseDealSize(raw.totalSharesValue as string | undefined);

    return {
      id: `finnhub:${sourceId}`,
      source: this.name,
      sourceId,
      companyName: companyName || symbol,
      symbol: symbol || companyName,
      exchange: normalizeExchange(raw.exchange as string | undefined),
      industry: raw.industry ? String(raw.industry) : null,
      status: raw.status ? String(raw.status) : null,
      currency: detectCurrency(raw.price as string | undefined, raw.currency as string | undefined),
      priceMin,
      priceMax,
      shareCount,
      expectedDealSize,
      listingDate,
      filingDate: raw.filingDate ? String(raw.filingDate) : null,
      notes: raw.notes ? String(raw.notes) : null,
      createdAt: timestamp,
      updatedAt: timestamp,
      raw
    };
  }
}

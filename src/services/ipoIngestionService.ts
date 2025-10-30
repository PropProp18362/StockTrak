import { IpoRepository } from '../db/ipoRepository';
import { NormalizedIpoEvent } from '../types';
import { IpoDataProvider, SyncContext } from '../providers/ipoDataProvider';

export interface SyncSummary {
  provider: string;
  fetched: number;
  inserted: number;
  updated: number;
  skipped: number;
  timestamp: string;
}

export interface SyncOptions {
  providerNames?: string[];
  reason?: string;
}

function shouldUpdate(existing: NormalizedIpoEvent, incoming: NormalizedIpoEvent): boolean {
  return (
    existing.companyName !== incoming.companyName ||
    existing.symbol !== incoming.symbol ||
    existing.exchange !== incoming.exchange ||
    existing.industry !== incoming.industry ||
    existing.status !== incoming.status ||
    existing.currency !== incoming.currency ||
    existing.priceMin !== incoming.priceMin ||
    existing.priceMax !== incoming.priceMax ||
    existing.shareCount !== incoming.shareCount ||
    existing.expectedDealSize !== incoming.expectedDealSize ||
    existing.listingDate !== incoming.listingDate ||
    existing.filingDate !== incoming.filingDate ||
    existing.notes !== incoming.notes ||
    JSON.stringify(existing.raw) !== JSON.stringify(incoming.raw)
  );
}

export class IpoIngestionService {
  constructor(
    private readonly repository: IpoRepository,
    private readonly providers: IpoDataProvider[]
  ) {}

  async syncUpcoming(options: SyncOptions = {}): Promise<SyncSummary[]> {
    const now = new Date();
    const timestamp = now.toISOString();
    const context: SyncContext = { now };

    const targetProviders = options.providerNames
      ? this.providers.filter((provider) => options.providerNames?.includes(provider.name))
      : this.providers;

    const summaries: SyncSummary[] = [];

    for (const provider of targetProviders) {
      const summary: SyncSummary = {
        provider: provider.name,
        fetched: 0,
        inserted: 0,
        updated: 0,
        skipped: 0,
        timestamp
      };

      const events = await provider.fetchUpcoming(context);
      summary.fetched = events.length;

      const deduped = new Map<string, NormalizedIpoEvent>();
      for (const event of events) {
        deduped.set(event.id, event);
      }

      for (const event of deduped.values()) {
        const current = this.repository.findById(event.id);
        const normalized: NormalizedIpoEvent = {
          ...event,
          createdAt: current?.createdAt ?? timestamp,
          updatedAt: timestamp
        };

        if (!current) {
          this.repository.upsert(normalized);
          summary.inserted += 1;
          continue;
        }

        if (shouldUpdate(current, normalized)) {
          this.repository.upsert({ ...normalized, createdAt: current.createdAt });
          summary.updated += 1;
        } else {
          summary.skipped += 1;
        }
      }

      summaries.push(summary);
    }

    return summaries;
  }
}

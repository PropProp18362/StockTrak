import Database from 'better-sqlite3';

import { initializeSchema } from '../src/db/connection';
import { IpoRepository } from '../src/db/ipoRepository';
import { IpoIngestionService } from '../src/services/ipoIngestionService';
import { NormalizedIpoEvent } from '../src/types';
import { IpoDataProvider, SyncContext } from '../src/providers/ipoDataProvider';

class MockProvider implements IpoDataProvider {
  name = 'mock-provider';
  private events: NormalizedIpoEvent[] = [];

  setEvents(events: NormalizedIpoEvent[]): void {
    this.events = events;
  }

  async fetchUpcoming(_context: SyncContext): Promise<NormalizedIpoEvent[]> {
    return this.events;
  }
}

function buildEvent(partial: Partial<NormalizedIpoEvent> = {}): NormalizedIpoEvent {
  const timestamp = new Date().toISOString();
  return {
    id: partial.id ?? `mock:${partial.symbol ?? 'SYM'}-${partial.listingDate ?? '2025-01-01'}`,
    source: partial.source ?? 'mock',
    sourceId: partial.sourceId ?? 'mock-source',
    companyName: partial.companyName ?? 'Mock Corp',
    symbol: partial.symbol ?? 'MOCK',
    exchange: partial.exchange ?? 'NASDAQ',
    industry: partial.industry ?? 'Technology',
    status: partial.status ?? 'expected',
    currency: partial.currency ?? 'USD',
    priceMin: partial.priceMin ?? 10,
    priceMax: partial.priceMax ?? 12,
    shareCount: partial.shareCount ?? 1_000_000,
    expectedDealSize: partial.expectedDealSize ?? 11_500_000,
    listingDate: partial.listingDate ?? '2025-01-01',
    filingDate: partial.filingDate ?? null,
    notes: partial.notes ?? null,
    createdAt: partial.createdAt ?? timestamp,
    updatedAt: partial.updatedAt ?? timestamp,
    raw: partial.raw ?? { sample: true }
  };
}

describe('IpoIngestionService', () => {
  let database: Database.Database;
  let repository: IpoRepository;
  let provider: MockProvider;
  let service: IpoIngestionService;

  beforeEach(() => {
    database = new Database(':memory:');
    initializeSchema(database);
    repository = new IpoRepository(database);
    provider = new MockProvider();
    service = new IpoIngestionService(repository, [provider]);
  });

  afterEach(() => {
    database.close();
  });

  it('ingests new IPO events and stores them in the repository', async () => {
    provider.setEvents([
      buildEvent({ id: 'mock:IPO1', sourceId: 'IPO1', symbol: 'IPO1', listingDate: '2025-02-01' }),
      buildEvent({ id: 'mock:IPO2', sourceId: 'IPO2', symbol: 'IPO2', listingDate: '2025-03-15' })
    ]);

    const [summary] = await service.syncUpcoming();
    expect(summary.inserted).toBe(2);
    expect(summary.updated).toBe(0);
    expect(summary.skipped).toBe(0);

    const result = repository.query({}, { page: 1, pageSize: 10 });
    expect(result.data).toHaveLength(2);
    const storedSymbols = result.data.map((item) => item.symbol).sort();
    expect(storedSymbols).toEqual(['IPO1', 'IPO2']);
  });

  it('updates existing IPO events when normalized fields change', async () => {
    provider.setEvents([
      buildEvent({ id: 'mock:IPO3', sourceId: 'IPO3', symbol: 'IPO3', priceMin: 10, priceMax: 12 })
    ]);
    await service.syncUpcoming();

    provider.setEvents([
      buildEvent({ id: 'mock:IPO3', sourceId: 'IPO3', symbol: 'IPO3', priceMin: 11, priceMax: 13 })
    ]);
    const [summary] = await service.syncUpcoming();

    expect(summary.inserted).toBe(0);
    expect(summary.updated).toBe(1);
    expect(summary.skipped).toBe(0);

    const stored = repository.findById('mock:IPO3');
    expect(stored?.priceMin).toBe(11);
    expect(stored?.priceMax).toBe(13);
  });

  it('deduplicates IPO events that share the same identifier within a sync run', async () => {
    provider.setEvents([
      buildEvent({ id: 'mock:IPO4', sourceId: 'IPO4', symbol: 'IPO4' }),
      buildEvent({ id: 'mock:IPO4', sourceId: 'IPO4', symbol: 'IPO4', priceMin: 15, priceMax: 18 })
    ]);

    const [summary] = await service.syncUpcoming();
    expect(summary.inserted).toBe(1);
    expect(summary.fetched).toBe(2);

    const stored = repository.findById('mock:IPO4');
    expect(stored?.priceMin).toBe(15);
    expect(stored?.priceMax).toBe(18);
  });
});

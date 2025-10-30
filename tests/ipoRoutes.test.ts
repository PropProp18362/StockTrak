import Database from 'better-sqlite3';
import type { Application } from 'express';
import request from 'supertest';

import { initializeSchema } from '../src/db/connection';
import { IpoRepository } from '../src/db/ipoRepository';
import { IpoIngestionService } from '../src/services/ipoIngestionService';
import { NormalizedIpoEvent } from '../src/types';
import { IpoDataProvider, SyncContext } from '../src/providers/ipoDataProvider';
import { createApp } from '../src/server';

class TestProvider implements IpoDataProvider {
  name = 'test-provider';
  private events: NormalizedIpoEvent[] = [];

  setEvents(events: NormalizedIpoEvent[]): void {
    this.events = events;
  }

  async fetchUpcoming(_context: SyncContext): Promise<NormalizedIpoEvent[]> {
    return this.events;
  }
}

function buildEvent(overrides: Partial<NormalizedIpoEvent>): NormalizedIpoEvent {
  const timestamp = new Date().toISOString();
  const listingDate = overrides.listingDate ?? '2025-04-01';
  return {
    id: overrides.id ?? `test:${overrides.symbol ?? 'IPO'}-${listingDate}`,
    source: overrides.source ?? 'test-provider',
    sourceId: overrides.sourceId ?? `${overrides.symbol ?? 'IPO'}-${listingDate}`,
    companyName: overrides.companyName ?? 'Test Company',
    symbol: overrides.symbol ?? 'IPO',
    exchange: overrides.exchange ?? 'NASDAQ',
    industry: overrides.industry ?? 'Technology',
    status: overrides.status ?? 'expected',
    currency: overrides.currency ?? 'USD',
    priceMin: overrides.priceMin ?? 10,
    priceMax: overrides.priceMax ?? 12,
    shareCount: overrides.shareCount ?? 1_000_000,
    expectedDealSize: overrides.expectedDealSize ?? 11_500_000,
    listingDate,
    filingDate: overrides.filingDate ?? null,
    notes: overrides.notes ?? null,
    createdAt: overrides.createdAt ?? timestamp,
    updatedAt: overrides.updatedAt ?? timestamp,
    raw: overrides.raw ?? { source: 'fixture' }
  };
}

describe('IPO routes', () => {
  let database: Database.Database;
  let repository: IpoRepository;
  let provider: TestProvider;
  let ingestionService: IpoIngestionService;
  let app: Application;

  beforeEach(() => {
    database = new Database(':memory:');
    initializeSchema(database);
    repository = new IpoRepository(database);
    provider = new TestProvider();
    ingestionService = new IpoIngestionService(repository, [provider]);
    app = createApp({ repository, ingestionService, cacheTtlSeconds: 2 }).app;
  });

  afterEach(() => {
    database.close();
  });

  async function seed(events: NormalizedIpoEvent[]) {
    provider.setEvents(events);
    await ingestionService.syncUpcoming();
  }

  it('returns upcoming IPO events with pagination and filtering', async () => {
    await seed([
      buildEvent({ symbol: 'AAA', exchange: 'NASDAQ', listingDate: '2025-05-01' }),
      buildEvent({ symbol: 'BBB', exchange: 'NYSE', listingDate: '2025-06-15', priceMin: 20, priceMax: 24 })
    ]);

    const response = await request(app)
      .get('/ipo/upcoming')
      .query({ exchange: 'nasdaq', pageSize: 1 })
      .expect(200);

    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]).toMatchObject({
      symbol: 'AAA',
      exchange: 'NASDAQ',
      priceRange: { min: 10, max: 12 }
    });
    expect(response.body.pagination.total).toBe(1);
    expect(response.body.pagination.pageSize).toBe(1);
  });

  it('fetches a single IPO event by identifier', async () => {
    await seed([buildEvent({ id: 'test:unique', symbol: 'UNIQ' })]);

    const response = await request(app).get('/ipo/test:unique').expect(200);
    expect(response.body.symbol).toBe('UNIQ');
    expect(response.body.priceRange).toEqual({ min: 10, max: 12 });
  });

  it('returns 404 when IPO event is not found', async () => {
    await request(app).get('/ipo/does-not-exist').expect(404);
  });

  it('caches upcoming queries and invalidates cache after manual resync', async () => {
    await seed([
      buildEvent({ id: 'test:cache', symbol: 'CACHE', listingDate: '2025-07-01' })
    ]);

    const querySpy = jest.spyOn(repository, 'query');

    await request(app).get('/ipo/upcoming').expect(200);
    await request(app).get('/ipo/upcoming').expect(200);
    expect(querySpy).toHaveBeenCalledTimes(1);

    provider.setEvents([
      buildEvent({ id: 'test:cache', symbol: 'CACHE', listingDate: '2025-07-01', priceMin: 30, priceMax: 35 })
    ]);

    await request(app).post('/ipo/resync').send({ providers: ['test-provider'] }).expect(202);
    await request(app).get('/ipo/upcoming').expect(200);
    expect(querySpy).toHaveBeenCalledTimes(2);

    const response = await request(app).get('/ipo/test:cache').expect(200);
    expect(response.body.priceRange).toEqual({ min: 30, max: 35 });
  });
});

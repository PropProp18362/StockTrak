import { SqliteDatabase } from './connection';
import {
  IpoQueryFilters,
  NormalizedIpoEvent,
  PaginatedResult,
  PaginationOptions
} from '../types';

export interface QueryOptions extends PaginationOptions {
  upcomingOnly?: boolean;
}

function toNormalized(row: any): NormalizedIpoEvent {
  return {
    id: row.id,
    source: row.source,
    sourceId: row.source_id,
    companyName: row.company_name,
    symbol: row.symbol,
    exchange: row.exchange,
    industry: row.industry,
    status: row.status,
    currency: row.currency,
    priceMin: row.price_min !== null ? Number(row.price_min) : null,
    priceMax: row.price_max !== null ? Number(row.price_max) : null,
    shareCount: row.share_count !== null ? Number(row.share_count) : null,
    expectedDealSize:
      row.expected_deal_size !== null ? Number(row.expected_deal_size) : null,
    listingDate: row.listing_date,
    filingDate: row.filing_date,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    raw: JSON.parse(row.raw_data)
  };
}

export class IpoRepository {
  constructor(private readonly db: SqliteDatabase) {}

  upsert(event: NormalizedIpoEvent): void {
    const statement = this.db.prepare(`
      INSERT INTO ipo_events (
        id,
        source,
        source_id,
        company_name,
        symbol,
        exchange,
        industry,
        status,
        currency,
        price_min,
        price_max,
        share_count,
        expected_deal_size,
        listing_date,
        filing_date,
        notes,
        raw_data,
        created_at,
        updated_at
      ) VALUES (
        @id,
        @source,
        @sourceId,
        @companyName,
        @symbol,
        @exchange,
        @industry,
        @status,
        @currency,
        @priceMin,
        @priceMax,
        @shareCount,
        @expectedDealSize,
        @listingDate,
        @filingDate,
        @notes,
        @raw,
        @createdAt,
        @updatedAt
      )
      ON CONFLICT(id) DO UPDATE SET
        company_name = excluded.company_name,
        symbol = excluded.symbol,
        exchange = excluded.exchange,
        industry = excluded.industry,
        status = excluded.status,
        currency = excluded.currency,
        price_min = excluded.price_min,
        price_max = excluded.price_max,
        share_count = excluded.share_count,
        expected_deal_size = excluded.expected_deal_size,
        listing_date = excluded.listing_date,
        filing_date = excluded.filing_date,
        notes = excluded.notes,
        raw_data = excluded.raw_data,
        updated_at = excluded.updated_at;
    `);

    statement.run({
      id: event.id,
      source: event.source,
      sourceId: event.sourceId,
      companyName: event.companyName,
      symbol: event.symbol,
      exchange: event.exchange,
      industry: event.industry,
      status: event.status,
      currency: event.currency,
      priceMin: event.priceMin,
      priceMax: event.priceMax,
      shareCount: event.shareCount,
      expectedDealSize: event.expectedDealSize,
      listingDate: event.listingDate,
      filingDate: event.filingDate,
      notes: event.notes,
      raw: JSON.stringify(event.raw),
      createdAt: event.createdAt,
      updatedAt: event.updatedAt
    });
  }

  findById(id: string): NormalizedIpoEvent | null {
    const statement = this.db.prepare(
      'SELECT * FROM ipo_events WHERE id = ? LIMIT 1'
    );
    const row = statement.get(id);
    return row ? toNormalized(row) : null;
  }

  query(
    filters: IpoQueryFilters,
    options: QueryOptions
  ): PaginatedResult<NormalizedIpoEvent> {
    const where: string[] = [];
    const params: any[] = [];

    if (filters.startDate) {
      where.push('listing_date >= ?');
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      where.push('listing_date <= ?');
      params.push(filters.endDate);
    }

    if (filters.exchange) {
      where.push('LOWER(exchange) = LOWER(?)');
      params.push(filters.exchange);
    }

    if (filters.industry) {
      where.push('LOWER(industry) = LOWER(?)');
      params.push(filters.industry);
    }

    if (filters.status) {
      where.push('LOWER(status) = LOWER(?)');
      params.push(filters.status);
    }

    if (options.upcomingOnly) {
      where.push('listing_date >= date("now")');
    }

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const countStatement = this.db.prepare(
      `SELECT COUNT(*) as total FROM ipo_events ${whereClause}`
    );
    const { total } = countStatement.get(...params);

    const offset = (options.page - 1) * options.pageSize;

    const queryStatement = this.db.prepare(
      `SELECT * FROM ipo_events
       ${whereClause}
       ORDER BY listing_date ASC, company_name ASC
       LIMIT ? OFFSET ?`
    );
    const rows = queryStatement.all(...params, options.pageSize, offset);

    const data = rows.map(toNormalized);
    const totalPages = total === 0 ? 0 : Math.ceil(total / options.pageSize);

    return {
      data,
      pagination: {
        page: options.page,
        pageSize: options.pageSize,
        total,
        totalPages
      }
    };
  }

  truncate(): void {
    this.db.exec('DELETE FROM ipo_events');
  }
}

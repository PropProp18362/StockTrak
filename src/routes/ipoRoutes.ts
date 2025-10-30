import { Router } from 'express';

import { QueryCache } from '../cache/queryCache';
import { IpoRepository } from '../db/ipoRepository';
import { CACHE_TTL_SECONDS, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from '../config';
import { IpoIngestionService } from '../services/ipoIngestionService';
import { IpoQueryFilters, NormalizedIpoEvent } from '../types';

interface RouterDependencies {
  repository: IpoRepository;
  ingestionService: IpoIngestionService;
  cacheTtlSeconds?: number;
}

function buildCacheKey(path: string, query: Record<string, unknown>): string {
  return `${path}?${JSON.stringify(query, Object.keys(query).sort())}`;
}

function toApi(event: NormalizedIpoEvent) {
  return {
    id: event.id,
    source: event.source,
    symbol: event.symbol,
    companyName: event.companyName,
    exchange: event.exchange,
    industry: event.industry,
    status: event.status,
    currency: event.currency,
    priceRange:
      event.priceMin !== null || event.priceMax !== null
        ? { min: event.priceMin, max: event.priceMax }
        : null,
    shareCount: event.shareCount,
    expectedDealSize: event.expectedDealSize,
    listingDate: event.listingDate,
    filingDate: event.filingDate,
    notes: event.notes,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt
  };
}

function parseFilters(query: Record<string, any>): IpoQueryFilters {
  const filters: IpoQueryFilters = {};
  if (typeof query.startDate === 'string') {
    filters.startDate = query.startDate;
  }
  if (typeof query.endDate === 'string') {
    filters.endDate = query.endDate;
  }
  if (typeof query.exchange === 'string') {
    filters.exchange = query.exchange;
  }
  if (typeof query.industry === 'string') {
    filters.industry = query.industry;
  }
  if (typeof query.status === 'string') {
    filters.status = query.status;
  }
  return filters;
}

function parsePagination(query: Record<string, any>) {
  const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1);
  const rawSize = Number.parseInt(query.pageSize ?? `${DEFAULT_PAGE_SIZE}`, 10) || DEFAULT_PAGE_SIZE;
  const pageSize = Math.min(Math.max(1, rawSize), MAX_PAGE_SIZE);
  return { page, pageSize };
}

export function createIpoRouter({
  repository,
  ingestionService,
  cacheTtlSeconds = CACHE_TTL_SECONDS
}: RouterDependencies): Router {
  const router = Router();
  const cache = new QueryCache<any>(cacheTtlSeconds * 1000);

  router.get('/upcoming', (req, res, next) => {
    try {
      const filters = parseFilters(req.query);
      const pagination = parsePagination(req.query);
      const cacheKey = buildCacheKey(req.path, { ...filters, ...pagination });
      const cached = cache.get(cacheKey);
      if (cached) {
        return res.json(cached);
      }

      const result = repository.query(filters, {
        ...pagination,
        upcomingOnly: true
      });
      const payload = {
        data: result.data.map(toApi),
        pagination: result.pagination
      };

      cache.set(cacheKey, payload);
      return res.json(payload);
    } catch (error) {
      return next(error);
    }
  });

  router.get('/:id', (req, res, next) => {
    try {
      const event = repository.findById(req.params.id);
      if (!event) {
        return res.status(404).json({ message: 'IPO event not found' });
      }
      return res.json(toApi(event));
    } catch (error) {
      return next(error);
    }
  });

  router.post('/resync', async (req, res, next) => {
    try {
      const providers = Array.isArray(req.body?.providers)
        ? (req.body.providers as string[])
        : undefined;
      const result = await ingestionService.syncUpcoming({ providerNames: providers, reason: 'manual' });
      cache.clear();
      return res.status(202).json({ summaries: result });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

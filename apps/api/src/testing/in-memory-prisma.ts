import { randomUUID } from "crypto";
import { Prisma } from "@prisma/client";
import type { PrismaService } from "../prisma/prisma.service";

type StockRecord = {
  id: string;
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  sector: string | null;
  industry: string | null;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
};

type QuoteRecord = {
  id: string;
  stockId: string;
  timestamp: Date;
  price: Prisma.Decimal;
  open: Prisma.Decimal | null;
  high: Prisma.Decimal | null;
  low: Prisma.Decimal | null;
  volume: number | null;
  createdAt: Date;
};

type HistoricalRecord = QuoteRecord & {
  date: Date;
  close: Prisma.Decimal;
  updatedAt: Date;
};

type IpoRecord = {
  id: string;
  stockId: string;
  status: string;
  expectedDate: Date | null;
  priceRangeMin: Prisma.Decimal | null;
  priceRangeMax: Prisma.Decimal | null;
  notes: string | null;
  source: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
};

type InsightRecord = {
  id: string;
  stockId: string;
  summary: string;
  detail: string | null;
  sentiment: string;
  confidence: Prisma.Decimal | null;
  source: string | null;
  generatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
};

type RecommendationRecord = {
  id: string;
  insightId: string;
  userId: string | null;
  action: string;
  rationale: string | null;
  priority: number;
  createdAt: Date;
  deletedAt: Date | null;
};

type PredictionRecord = {
  id: string;
  stockId: string;
  horizon: string;
  expectedReturnBps: Prisma.Decimal | null;
  projectedPrice: Prisma.Decimal | null;
  confidence: Prisma.Decimal | null;
  rationale: string | null;
  generatedAt: Date;
  validUntil: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
};

type UpsertArgs = {
  where: { stockId_date: { stockId: string; date: Date } } | { stockId: string };
  update: Record<string, unknown>;
  create: Record<string, unknown>;
};

type FindManyArgs = {
  where?: Record<string, unknown>;
  orderBy?: Record<string, "asc" | "desc">;
  take?: number;
  include?: Record<string, unknown>;
};

type FindUniqueArgs = {
  where: Record<string, unknown>;
  include?: Record<string, unknown>;
};

function matchesWhere<TRecord extends Record<string, unknown>>(record: TRecord, where?: Record<string, unknown>): boolean {
  if (!where) {
    return true;
  }

  return Object.entries(where).every(([key, value]) => {
    if (value && typeof value === "object" && "gte" in (value as Record<string, unknown>)) {
      const comparator = value as { gte?: Date };
      if (comparator.gte instanceof Date) {
        return record[key] instanceof Date && (record[key] as Date) >= comparator.gte;
      }
    }

    if (value === null) {
      return record[key] === null;
    }

    return record[key] === value;
  });
}

function orderBy<TRecord extends Record<string, unknown>>(records: TRecord[], order?: Record<string, "asc" | "desc">): TRecord[] {
  if (!order) {
    return records;
  }

  const [[field, direction]] = Object.entries(order);
  return [...records].sort((a, b) => {
    const left = a[field];
    const right = b[field];

    if (left instanceof Date && right instanceof Date) {
      return direction === "asc" ? left.getTime() - right.getTime() : right.getTime() - left.getTime();
    }

    if (left instanceof Prisma.Decimal && right instanceof Prisma.Decimal) {
      return direction === "asc" ? left.comparedTo(right) : right.comparedTo(left);
    }

    if (typeof left === "number" && typeof right === "number") {
      return direction === "asc" ? left - right : right - left;
    }

    return 0;
  });
}

function mapInclude<TRecord extends Record<string, unknown>>(record: TRecord, include: Record<string, unknown> | undefined): TRecord {
  if (!include) {
    return record;
  }

  return { ...record };
}

export class InMemoryPrismaService {
  private readonly stocks = new Map<string, StockRecord>();
  private readonly stocksBySymbol = new Map<string, StockRecord>();
  private readonly quotes: QuoteRecord[] = [];
  private readonly historicalPrices = new Map<string, HistoricalRecord>();
  private readonly ipoEvents = new Map<string, IpoRecord>();
  private readonly insights = new Map<string, InsightRecord>();
  private readonly recommendations: RecommendationRecord[] = [];

  readonly stock = {
    create: async ({ data }: { data: Record<string, unknown> }) => {
      const id = randomUUID();
      const now = new Date();
      const record: StockRecord = {
        id,
        symbol: data.symbol as string,
        name: data.name as string,
        exchange: data.exchange as string,
        currency: data.currency as string,
        sector: (data.sector as string | null | undefined) ?? null,
        industry: (data.industry as string | null | undefined) ?? null,
        description: (data.description as string | null | undefined) ?? null,
        isActive: (data.isActive as boolean | undefined) ?? true,
        createdAt: now,
        updatedAt: now,
        deletedAt: null
      };

      this.stocks.set(id, record);
      this.stocksBySymbol.set(record.symbol, record);
      return { ...record };
    },
    findUnique: async ({ where }: { where: Record<string, unknown> }) => {
      if (where.id) {
        const record = this.stocks.get(where.id as string);
        return record ? { ...record } : null;
      }

      if (where.symbol) {
        const record = this.stocksBySymbol.get(where.symbol as string);
        return record ? { ...record } : null;
      }

      return null;
    }
  };

  readonly stockQuote = {
    create: async ({ data }: { data: Record<string, unknown> }) => {
      const record: QuoteRecord = {
        id: randomUUID(),
        stockId: data.stockId as string,
        timestamp: data.timestamp instanceof Date ? data.timestamp : new Date(data.timestamp as string),
        price: new Prisma.Decimal(data.price as number),
        open: data.open === undefined ? null : new Prisma.Decimal(data.open as number),
        high: data.high === undefined ? null : new Prisma.Decimal(data.high as number),
        low: data.low === undefined ? null : new Prisma.Decimal(data.low as number),
        volume: (data.volume as number | undefined) ?? null,
        createdAt: new Date()
      };

      this.quotes.push(record);
      return { ...record };
    },
    findMany: async (args: FindManyArgs) => {
      const filtered = this.quotes.filter((quote) => matchesWhere(quote as Record<string, unknown>, args.where));
      const ordered = orderBy(filtered, args.orderBy);
      const sliced = typeof args.take === "number" ? ordered.slice(0, args.take) : ordered;
      return sliced.map((quote) => ({ ...quote }));
    }
  };

  readonly historicalPrice = {
    upsert: async ({ where, update, create }: UpsertArgs) => {
      if (!("stockId_date" in where)) {
        throw new Error("Invalid upsert arguments for historical price");
      }

      const key = `${where.stockId_date.stockId}:${where.stockId_date.date.toISOString()}`;
      const existing = this.historicalPrices.get(key);
      const now = new Date();

      if (existing) {
        existing.open = new Prisma.Decimal((update.open as number) ?? existing.open);
        existing.high = new Prisma.Decimal((update.high as number) ?? existing.high);
        existing.low = new Prisma.Decimal((update.low as number) ?? existing.low);
        existing.close = new Prisma.Decimal((update.close as number) ?? existing.close);
        existing.volume = (update.volume as number | undefined) ?? existing.volume;
        existing.updatedAt = now;
        return { ...existing };
      }

      const record: HistoricalRecord = {
        id: randomUUID(),
        stockId: create.stockId as string,
        date: create.date instanceof Date ? (create.date as Date) : new Date(create.date as string),
        open: new Prisma.Decimal(create.open as number),
        high: new Prisma.Decimal(create.high as number),
        low: new Prisma.Decimal(create.low as number),
        close: new Prisma.Decimal(create.close as number),
        volume: (create.volume as number | undefined) ?? null,
        createdAt: now,
        updatedAt: now,
        timestamp: new Date(create.date as Date)
      } as unknown as HistoricalRecord;

      record.timestamp = record.date;
      this.historicalPrices.set(key, record);
      return { ...record };
    },
    findMany: async (args: FindManyArgs) => {
      const records = [...this.historicalPrices.values()].filter((price) => matchesWhere(price as Record<string, unknown>, args.where));
      const ordered = orderBy(records, args.orderBy);
      const sliced = typeof args.take === "number" ? ordered.slice(0, args.take) : ordered;
      return sliced.map((price) => ({ ...price }));
    }
  };

  readonly ipoEvent = {
    upsert: async ({ where, update, create }: UpsertArgs) => {
      if (!("stockId" in where)) {
        throw new Error("Invalid upsert arguments for IPO event");
      }

      const existing = this.ipoEvents.get(where.stockId);
      const now = new Date();

      if (existing) {
        existing.status = (update.status as string) ?? existing.status;
        existing.expectedDate = update.expectedDate
          ? new Date(update.expectedDate as Date | string)
          : existing.expectedDate;
        existing.priceRangeMin = update.priceRangeMin === undefined ? existing.priceRangeMin : new Prisma.Decimal(update.priceRangeMin as number);
        existing.priceRangeMax = update.priceRangeMax === undefined ? existing.priceRangeMax : new Prisma.Decimal(update.priceRangeMax as number);
        existing.notes = (update.notes as string | null | undefined) ?? existing.notes;
        existing.source = (update.source as string | null | undefined) ?? existing.source;
        existing.updatedAt = now;
        return { ...existing };
      }

      const record: IpoRecord = {
        id: randomUUID(),
        stockId: create.stockId as string,
        status: create.status as string,
        expectedDate: create.expectedDate ? new Date(create.expectedDate as Date | string) : null,
        priceRangeMin: create.priceRangeMin === undefined ? null : new Prisma.Decimal(create.priceRangeMin as number),
        priceRangeMax: create.priceRangeMax === undefined ? null : new Prisma.Decimal(create.priceRangeMax as number),
        notes: (create.notes as string | null | undefined) ?? null,
        source: (create.source as string | null | undefined) ?? null,
        createdAt: now,
        updatedAt: now,
        deletedAt: null
      };

      this.ipoEvents.set(record.stockId, record);
      return { ...record };
    },
    findUnique: async ({ where, include }: FindUniqueArgs) => {
      const key = where.stockId as string;
      const record = this.ipoEvents.get(key);
      return record ? mapInclude({ ...record }, include) : null;
    },
    findMany: async (args: FindManyArgs) => {
      const records = [...this.ipoEvents.values()].filter((ipo) => matchesWhere(ipo as Record<string, unknown>, args.where));
      const ordered = orderBy(records, args.orderBy);
      const sliced = typeof args.take === "number" ? ordered.slice(0, args.take) : ordered;
      return sliced.map((ipo) => mapInclude({ ...ipo }, args.include));
    }
  };

  readonly aiInsight = {
    create: async ({ data }: { data: Record<string, unknown> }) => {
      const now = new Date();
      const record: InsightRecord = {
        id: randomUUID(),
        stockId: data.stockId as string,
        summary: data.summary as string,
        detail: (data.detail as string | null | undefined) ?? null,
        sentiment: data.sentiment as string,
        confidence: data.confidence === undefined ? null : new Prisma.Decimal(data.confidence as number),
        source: (data.source as string | null | undefined) ?? null,
        generatedAt: data.generatedAt ? new Date(data.generatedAt as Date | string) : now,
        createdAt: now,
        updatedAt: now,
        deletedAt: null
      };

      this.insights.set(record.id, record);
      return { ...record };
    },
    findUnique: async ({ where, include }: FindUniqueArgs) => {
      const id = where.id as string;
      const record = this.insights.get(id);
      if (!record) {
        return null;
      }

      return this.attachRecommendations({ ...record }, include);
    },
    findMany: async (args: FindManyArgs) => {
      const records = [...this.insights.values()].filter((insight) => matchesWhere(insight as Record<string, unknown>, args.where));
      const ordered = orderBy(records, args.orderBy);
      const sliced = typeof args.take === "number" ? ordered.slice(0, args.take) : ordered;
      return sliced.map((insight) => this.attachRecommendations({ ...insight }, args.include));
    },
    findFirst: async (args: FindManyArgs) => {
      const [first] = await this.aiInsight.findMany({ ...args, take: 1 });
      return first ?? null;
    }
  };

  readonly aiRecommendation = {
    create: async ({ data }: { data: Record<string, unknown> }) => {
      const record: RecommendationRecord = {
        id: randomUUID(),
        insightId: data.insightId as string,
        userId: (data.userId as string | undefined) ?? null,
        action: data.action as string,
        rationale: (data.rationale as string | null | undefined) ?? null,
        priority: (data.priority as number | undefined) ?? 0,
        createdAt: new Date(),
        deletedAt: null
      };

      this.recommendations.push(record);
      return { ...record };
    }
  };

  async $transaction<TResult>(executor: (tx: PrismaService) => Promise<TResult>): Promise<TResult> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return executor(this as unknown as any);
  }

  private attachRecommendations<T extends InsightRecord>(insight: T, include?: Record<string, unknown>) {
    if (include?.recommendations) {
      const recommendations = this.recommendations
        .filter((recommendation) => recommendation.insightId === insight.id)
        .map((recommendation) => ({ ...recommendation }));

      return {
        ...insight,
        recommendations
      };
    }

    return insight;
  }
}

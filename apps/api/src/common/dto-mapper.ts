import type { AiInsight, AiPrediction, AiRecommendation, HistoricalPrice, IpoEvent, Prisma, Stock, StockQuote } from "@prisma/client";
import type {
  AiInsightDto,
  AiPredictionDto,
  AiRecommendationDto,
  HistoricalPriceDto,
  IpoEventDto,
  StockDto,
  StockQuoteDto
} from "@acme/types";

function toIsoString(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}

function toNumber(value: Prisma.Decimal | number | null | undefined): number | null {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === "number") {
    return value;
  }

  return value.toNumber();
}

export function mapStock(stock: Stock): StockDto {
  return {
    id: stock.id,
    symbol: stock.symbol,
    name: stock.name,
    exchange: stock.exchange,
    currency: stock.currency,
    sector: stock.sector,
    industry: stock.industry,
    description: stock.description,
    isActive: stock.isActive,
    createdAt: stock.createdAt.toISOString(),
    updatedAt: stock.updatedAt.toISOString(),
    deletedAt: toIsoString(stock.deletedAt)
  };
}

export function mapStockQuote(quote: StockQuote): StockQuoteDto {
  return {
    id: quote.id,
    stockId: quote.stockId,
    timestamp: quote.timestamp.toISOString(),
    price: toNumber(quote.price) ?? 0,
    open: toNumber(quote.open),
    high: toNumber(quote.high),
    low: toNumber(quote.low),
    volume: quote.volume ?? null,
    createdAt: quote.createdAt.toISOString()
  };
}

export function mapHistoricalPrice(price: HistoricalPrice): HistoricalPriceDto {
  return {
    id: price.id,
    stockId: price.stockId,
    date: price.date.toISOString(),
    open: toNumber(price.open) ?? 0,
    high: toNumber(price.high) ?? 0,
    low: toNumber(price.low) ?? 0,
    close: toNumber(price.close) ?? 0,
    volume: price.volume ?? null,
    createdAt: price.createdAt.toISOString(),
    updatedAt: price.updatedAt.toISOString()
  };
}

export function mapIpoEvent(event: IpoEvent): IpoEventDto {
  return {
    id: event.id,
    stockId: event.stockId,
    status: event.status,
    expectedDate: toIsoString(event.expectedDate),
    priceRangeMin: toNumber(event.priceRangeMin),
    priceRangeMax: toNumber(event.priceRangeMax),
    notes: event.notes,
    source: event.source,
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
    deletedAt: toIsoString(event.deletedAt)
  };
}

export function mapAiRecommendation(recommendation: AiRecommendation): AiRecommendationDto {
  return {
    id: recommendation.id,
    insightId: recommendation.insightId,
    userId: recommendation.userId,
    action: recommendation.action,
    rationale: recommendation.rationale,
    priority: recommendation.priority,
    createdAt: recommendation.createdAt.toISOString(),
    deletedAt: toIsoString(recommendation.deletedAt)
  };
}

export function mapAiInsight<T extends AiRecommendation | undefined | null>(
  insight: AiInsight & { recommendations?: T[] | null }
): AiInsightDto {
  return {
    id: insight.id,
    stockId: insight.stockId,
    summary: insight.summary,
    detail: insight.detail,
    sentiment: insight.sentiment,
    confidence: toNumber(insight.confidence),
    source: insight.source,
    generatedAt: insight.generatedAt.toISOString(),
    createdAt: insight.createdAt.toISOString(),
    updatedAt: insight.updatedAt.toISOString(),
    deletedAt: toIsoString(insight.deletedAt),
    recommendations: insight.recommendations?.map(mapAiRecommendation)
  };
}

export function mapAiPrediction(prediction: AiPrediction): AiPredictionDto {
  return {
    id: prediction.id,
    stockId: prediction.stockId,
    horizon: prediction.horizon,
    expectedReturnBps: toNumber(prediction.expectedReturnBps),
    projectedPrice: toNumber(prediction.projectedPrice),
    confidence: toNumber(prediction.confidence),
    rationale: prediction.rationale,
    generatedAt: prediction.generatedAt.toISOString(),
    validUntil: toIsoString(prediction.validUntil),
    createdAt: prediction.createdAt.toISOString(),
    updatedAt: prediction.updatedAt.toISOString(),
    deletedAt: toIsoString(prediction.deletedAt)
  };
}

import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { mapHistoricalPrice, mapStock, mapStockQuote } from "../../common/dto-mapper";
import type {
  CreateHistoricalPriceInput,
  CreateStockInput,
  HistoricalPriceDto,
  RecordStockQuoteInput,
  StockDto,
  StockQuoteDto
} from "@acme/types";

@Injectable()
export class StocksRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createStock(input: CreateStockInput): Promise<StockDto> {
    const record = await this.prisma.stock.create({
      data: {
        symbol: input.symbol,
        name: input.name,
        exchange: input.exchange,
        currency: input.currency,
        sector: input.sector ?? undefined,
        industry: input.industry ?? undefined,
        description: input.description ?? undefined,
        isActive: input.isActive ?? true
      }
    });

    return mapStock(record);
  }

  async findBySymbol(symbol: string): Promise<StockDto | null> {
    const record = await this.prisma.stock.findUnique({ where: { symbol } });
    return record ? mapStock(record) : null;
  }

  async recordIntradayQuote(stockId: string, input: RecordStockQuoteInput): Promise<StockQuoteDto> {
    const record = await this.prisma.stockQuote.create({
      data: {
        stockId,
        timestamp: new Date(input.timestamp),
        price: input.price,
        open: input.open ?? undefined,
        high: input.high ?? undefined,
        low: input.low ?? undefined,
        volume: input.volume ?? undefined
      }
    });

    return mapStockQuote(record);
  }

  async listIntradayQuotes(stockId: string, limit = 20): Promise<StockQuoteDto[]> {
    const records = await this.prisma.stockQuote.findMany({
      where: { stockId },
      orderBy: { timestamp: "desc" },
      take: limit
    });

    return records.map(mapStockQuote);
  }

  async upsertHistoricalPrice(stockId: string, input: CreateHistoricalPriceInput): Promise<HistoricalPriceDto> {
    const record = await this.prisma.historicalPrice.upsert({
      where: {
        stockId_date: {
          stockId,
          date: new Date(input.date)
        }
      },
      update: {
        open: input.open,
        high: input.high,
        low: input.low,
        close: input.close,
        volume: input.volume ?? undefined
      },
      create: {
        stockId,
        date: new Date(input.date),
        open: input.open,
        high: input.high,
        low: input.low,
        close: input.close,
        volume: input.volume ?? undefined
      }
    });

    return mapHistoricalPrice(record);
  }

  async listHistoricalPrices(stockId: string, limit = 30): Promise<HistoricalPriceDto[]> {
    const records = await this.prisma.historicalPrice.findMany({
      where: { stockId },
      orderBy: { date: "desc" },
      take: limit
    });

    return records.map(mapHistoricalPrice);
  }
}

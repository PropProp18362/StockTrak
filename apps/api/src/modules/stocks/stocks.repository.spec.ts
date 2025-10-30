import { StocksRepository } from "./stocks.repository";
import type { PrismaService } from "../../prisma/prisma.service";
import { InMemoryPrismaService } from "../../testing/in-memory-prisma";

const isoRegex = /\d{4}-\d{2}-\d{2}T/;

describe("StocksRepository", () => {
  let prisma: InMemoryPrismaService;
  let repository: StocksRepository;

  beforeEach(() => {
    prisma = new InMemoryPrismaService();
    repository = new StocksRepository(prisma as unknown as PrismaService);
  });

  it("creates a stock and returns a DTO", async () => {
    const stock = await repository.createStock({
      symbol: "AAPL",
      name: "Apple Inc.",
      exchange: "NASDAQ",
      currency: "USD"
    });

    expect(stock).toMatchObject({
      symbol: "AAPL",
      name: "Apple Inc.",
      exchange: "NASDAQ",
      currency: "USD",
      isActive: true
    });
    expect(stock.createdAt).toMatch(isoRegex);
    expect(stock.updatedAt).toMatch(isoRegex);

    const fetched = await repository.findBySymbol("AAPL");
    expect(fetched).toMatchObject({ id: stock.id, symbol: "AAPL" });
  });

  it("records and lists intraday quotes in descending order", async () => {
    const stock = await repository.createStock({
      symbol: "TSLA",
      name: "Tesla",
      exchange: "NASDAQ",
      currency: "USD"
    });

    await repository.recordIntradayQuote(stock.id, {
      timestamp: "2024-01-01T10:00:00.000Z",
      price: 190.12,
      volume: 1_000_000
    });

    await repository.recordIntradayQuote(stock.id, {
      timestamp: "2024-01-01T11:00:00.000Z",
      price: 191.99,
      volume: 1_200_000
    });

    const quotes = await repository.listIntradayQuotes(stock.id, 5);
    expect(quotes).toHaveLength(2);
    expect(quotes[0].price).toBeCloseTo(191.99);
    expect(quotes[1].price).toBeCloseTo(190.12);
  });

  it("upserts and lists historical prices", async () => {
    const stock = await repository.createStock({
      symbol: "MSFT",
      name: "Microsoft",
      exchange: "NASDAQ",
      currency: "USD"
    });

    await repository.upsertHistoricalPrice(stock.id, {
      date: "2024-02-01T00:00:00.000Z",
      open: 400,
      high: 410,
      low: 395,
      close: 405,
      volume: 5_000_000
    });

    await repository.upsertHistoricalPrice(stock.id, {
      date: "2024-02-01T00:00:00.000Z",
      open: 402,
      high: 415,
      low: 399,
      close: 410,
      volume: 5_200_000
    });

    const history = await repository.listHistoricalPrices(stock.id, 10);
    expect(history).toHaveLength(1);
    expect(history[0].close).toBeCloseTo(410);
    expect(history[0].volume).toBe(5_200_000);
  });
});

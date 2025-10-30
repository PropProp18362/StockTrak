import { InsightsRepository } from "./insights.repository";
import type { PrismaService } from "../../prisma/prisma.service";
import { InMemoryPrismaService } from "../../testing/in-memory-prisma";
import { StocksRepository } from "../stocks/stocks.repository";
import { RecommendationAction, Sentiment } from "@acme/types";

describe("InsightsRepository", () => {
  let prisma: InMemoryPrismaService;
  let repository: InsightsRepository;
  let stocksRepository: StocksRepository;

  beforeEach(() => {
    prisma = new InMemoryPrismaService();
    repository = new InsightsRepository(prisma as unknown as PrismaService);
    stocksRepository = new StocksRepository(prisma as unknown as PrismaService);
  });

  it("creates an insight with recommendations", async () => {
    const stock = await stocksRepository.createStock({
      symbol: "NVDA",
      name: "NVIDIA",
      exchange: "NASDAQ",
      currency: "USD"
    });

    const insight = await repository.createInsight({
      stockId: stock.id,
      summary: "AI demand remains strong",
      detail: "Datacenter growth continues to accelerate year over year.",
      sentiment: Sentiment.BULLISH,
      confidence: 0.82,
      source: "test-suite",
      recommendations: [
        {
          action: RecommendationAction.BUY,
          rationale: "Sustained GPU demand",
          priority: 0
        }
      ]
    });

    expect(insight.stockId).toBe(stock.id);
    expect(insight.recommendations).toHaveLength(1);
    expect(insight.recommendations?.[0].action).toBe(RecommendationAction.BUY);
    expect(insight.sentiment).toBe(Sentiment.BULLISH);
  });

  it("lists insights by stock sorted by generated date", async () => {
    const stock = await stocksRepository.createStock({
      symbol: "SHOP",
      name: "Shopify",
      exchange: "NYSE",
      currency: "USD"
    });

    await repository.createInsight({
      stockId: stock.id,
      summary: "Margin expansion expected",
      sentiment: Sentiment.NEUTRAL,
      generatedAt: "2024-01-01T00:00:00.000Z",
      recommendations: []
    });

    await repository.createInsight({
      stockId: stock.id,
      summary: "International growth picks up",
      sentiment: Sentiment.BULLISH,
      generatedAt: "2024-01-02T00:00:00.000Z",
      recommendations: []
    });

    const insights = await repository.listByStock(stock.id, 10);
    expect(insights).toHaveLength(2);
    expect(insights[0].summary).toContain("International");

    const latest = await repository.latestForStock(stock.id);
    expect(latest?.summary).toContain("International");
  });
});

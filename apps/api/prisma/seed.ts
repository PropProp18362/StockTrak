import { PrismaClient, DataProviderName, DataProviderState, IpoStatus, PreferenceKey, RecommendationAction, Sentiment } from "@prisma/client";

const prisma = new PrismaClient();

async function seedStocks() {
  const apple = await prisma.stock.upsert({
    where: { symbol: "AAPL" },
    update: {
      name: "Apple Inc.",
      exchange: "NASDAQ",
      currency: "USD",
      sector: "Technology",
      industry: "Consumer Electronics"
    },
    create: {
      symbol: "AAPL",
      name: "Apple Inc.",
      exchange: "NASDAQ",
      currency: "USD",
      sector: "Technology",
      industry: "Consumer Electronics",
      description: "Apple designs, manufactures, and markets smartphones, personal computers, and wearables."
    }
  });

  const tesla = await prisma.stock.upsert({
    where: { symbol: "TSLA" },
    update: {
      name: "Tesla, Inc.",
      exchange: "NASDAQ",
      currency: "USD",
      sector: "Automotive",
      industry: "Auto Manufacturers"
    },
    create: {
      symbol: "TSLA",
      name: "Tesla, Inc.",
      exchange: "NASDAQ",
      currency: "USD",
      sector: "Automotive",
      industry: "Auto Manufacturers",
      description: "Tesla designs and manufactures electric vehicles, battery energy storage, and solar products."
    }
  });

  return { apple, tesla };
}

async function seedUsers() {
  const alice = await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {
      displayName: "Alice Trader"
    },
    create: {
      email: "alice@example.com",
      displayName: "Alice Trader"
    }
  });

  await prisma.userPreference.upsert({
    where: {
      userId_key: {
        userId: alice.id,
        key: PreferenceKey.THEME
      }
    },
    update: {
      value: { mode: "dark" }
    },
    create: {
      userId: alice.id,
      key: PreferenceKey.THEME,
      value: { mode: "dark" }
    }
  });

  await prisma.userPreference.upsert({
    where: {
      userId_key: {
        userId: alice.id,
        key: PreferenceKey.NOTIFICATIONS
      }
    },
    update: {
      value: { email: true, push: false }
    },
    create: {
      userId: alice.id,
      key: PreferenceKey.NOTIFICATIONS,
      value: { email: true, push: false }
    }
  });

  return { alice };
}

async function seedWatchlists(userId: string, stockIds: string[]) {
  const primary = await prisma.watchlist.upsert({
    where: {
      userId_name: {
        userId,
        name: "Primary"
      }
    },
    update: {
      isDefault: true
    },
    create: {
      userId,
      name: "Primary",
      isDefault: true
    }
  });

  await prisma.watchlistItem.deleteMany({ where: { watchlistId: primary.id } });
  await prisma.watchlistItem.createMany({
    data: stockIds.map((stockId, index) => ({
      watchlistId: primary.id,
      stockId,
      position: index
    }))
  });
}

async function seedQuotes(stockId: string) {
  const now = new Date();
  const basePrice = 180;
  await prisma.stockQuote.createMany({
    data: Array.from({ length: 5 }).map((_, index) => ({
      stockId,
      timestamp: new Date(now.getTime() - index * 15 * 60 * 1000),
      price: basePrice + index,
      open: basePrice + index - 0.5,
      high: basePrice + index + 1,
      low: basePrice + index - 1,
      volume: 1_000_000 + index * 1000
    }))
  });

  await prisma.historicalPrice.upsert({
    where: {
      stockId_date: {
        stockId,
        date: new Date("2024-01-02T00:00:00.000Z")
      }
    },
    update: {
      close: basePrice + 2
    },
    create: {
      stockId,
      date: new Date("2024-01-02T00:00:00.000Z"),
      open: basePrice,
      high: basePrice + 5,
      low: basePrice - 3,
      close: basePrice + 1,
      volume: 5_000_000
    }
  });
}

async function seedIpo(stockId: string) {
  await prisma.ipoEvent.upsert({
    where: { stockId },
    update: {
      status: IpoStatus.LISTED,
      expectedDate: new Date("2010-10-12T00:00:00.000Z")
    },
    create: {
      stockId,
      status: IpoStatus.LISTED,
      expectedDate: new Date("2010-10-12T00:00:00.000Z"),
      priceRangeMin: 15,
      priceRangeMax: 18,
      notes: "Historic IPO event",
      source: "NASDAQ"
    }
  });
}

async function seedInsights(stockId: string, userId: string) {
  const insight = await prisma.aiInsight.create({
    data: {
      stockId,
      summary: "AI notes continued growth momentum driven by services revenue.",
      detail: "Recent earnings beat expectations with significant services growth and resilient device sales.",
      sentiment: Sentiment.BULLISH,
      confidence: 0.78,
      source: "internal-llm",
      generatedAt: new Date()
    }
  });

  await prisma.aiRecommendation.create({
    data: {
      insightId: insight.id,
      userId,
      action: RecommendationAction.BUY,
      rationale: "Revenue diversification reduces reliance on iPhone sales.",
      priority: 1
    }
  });
}

async function seedProviders() {
  const providers = [
    {
      provider: DataProviderName.ALPHA_VANTAGE,
      status: DataProviderState.ONLINE,
      latencyMs: 220,
      statusMessage: "Operational"
    },
    {
      provider: DataProviderName.POLYGON,
      status: DataProviderState.DEGRADED,
      latencyMs: 560,
      statusMessage: "Elevated response times"
    },
    {
      provider: DataProviderName.INTERNAL,
      status: DataProviderState.MAINTENANCE,
      latencyMs: null,
      statusMessage: "Nightly sync"
    }
  ];

  for (const entry of providers) {
    await prisma.dataProviderStatus.upsert({
      where: { provider: entry.provider },
      update: {
        status: entry.status,
        latencyMs: entry.latencyMs ?? undefined,
        statusMessage: entry.statusMessage,
        lastCheckedAt: new Date()
      },
      create: {
        provider: entry.provider,
        status: entry.status,
        latencyMs: entry.latencyMs ?? undefined,
        statusMessage: entry.statusMessage,
        lastCheckedAt: new Date()
      }
    });
  }
}

async function main() {
  const { apple, tesla } = await seedStocks();
  const { alice } = await seedUsers();

  await seedWatchlists(alice.id, [apple.id, tesla.id]);
  await seedQuotes(apple.id);
  await seedQuotes(tesla.id);
  await seedIpo(tesla.id);
  await seedInsights(apple.id, alice.id);
  await seedProviders();
}

main()
  .then(() => {
    // eslint-disable-next-line no-console
    console.log("Database seeded successfully");
  })
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error("Seeding failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

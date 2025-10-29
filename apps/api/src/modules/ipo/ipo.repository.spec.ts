import { IpoRepository } from "./ipo.repository";
import type { PrismaService } from "../../prisma/prisma.service";
import { InMemoryPrismaService } from "../../testing/in-memory-prisma";
import { StocksRepository } from "../stocks/stocks.repository";
import { IpoStatus } from "@acme/types";

describe("IpoRepository", () => {
  let prisma: InMemoryPrismaService;
  let repository: IpoRepository;
  let stocksRepository: StocksRepository;

  beforeEach(() => {
    prisma = new InMemoryPrismaService();
    repository = new IpoRepository(prisma as unknown as PrismaService);
    stocksRepository = new StocksRepository(prisma as unknown as PrismaService);
  });

  it("upserts an IPO event and finds it by stock id", async () => {
    const stock = await stocksRepository.createStock({
      symbol: "ABCD",
      name: "ABCD Corp",
      exchange: "NYSE",
      currency: "USD"
    });

    const ipo = await repository.upsert({
      stockId: stock.id,
      status: IpoStatus.FILED,
      expectedDate: "2025-05-15T00:00:00.000Z",
      priceRangeMin: 25,
      priceRangeMax: 32,
      notes: "Filing submitted"
    });

    expect(ipo.stockId).toBe(stock.id);
    expect(ipo.status).toBe(IpoStatus.FILED);

    const fetched = await repository.findByStockId(stock.id);
    expect(fetched?.expectedDate).toBe("2025-05-15T00:00:00.000Z");

    await repository.upsert({
      stockId: stock.id,
      status: IpoStatus.PRICED,
      expectedDate: "2025-05-20T00:00:00.000Z"
    });

    const updated = await repository.findByStockId(stock.id);
    expect(updated?.status).toBe(IpoStatus.PRICED);
    expect(updated?.expectedDate).toBe("2025-05-20T00:00:00.000Z");
  });

  it("lists upcoming IPO events sorted by date", async () => {
    const first = await stocksRepository.createStock({
      symbol: "XYZ1",
      name: "First Future",
      exchange: "NYSE",
      currency: "USD"
    });
    const second = await stocksRepository.createStock({
      symbol: "XYZ2",
      name: "Second Future",
      exchange: "NYSE",
      currency: "USD"
    });
    const past = await stocksRepository.createStock({
      symbol: "XYZ3",
      name: "Past Listing",
      exchange: "NYSE",
      currency: "USD"
    });

    await repository.upsert({
      stockId: first.id,
      status: IpoStatus.FILED,
      expectedDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    });

    await repository.upsert({
      stockId: second.id,
      status: IpoStatus.FILED,
      expectedDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
    });

    await repository.upsert({
      stockId: past.id,
      status: IpoStatus.LISTED,
      expectedDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    });

    const upcoming = await repository.listUpcoming(5);
    expect(upcoming).toHaveLength(2);
    expect(new Date(upcoming[0].expectedDate ?? "").getTime()).toBeLessThan(
      new Date(upcoming[1].expectedDate ?? "").getTime()
    );
  });
});

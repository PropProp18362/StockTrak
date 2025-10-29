import { Injectable } from "@nestjs/common";
import type { IpoEventDto, UpsertIpoEventInput } from "@acme/types";
import { mapIpoEvent } from "../../common/dto-mapper";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class IpoRepository {
  constructor(private readonly prisma: PrismaService) {}

  async upsert(event: UpsertIpoEventInput): Promise<IpoEventDto> {
    const record = await this.prisma.ipoEvent.upsert({
      where: { stockId: event.stockId },
      update: {
        status: event.status,
        expectedDate: event.expectedDate ? new Date(event.expectedDate) : undefined,
        priceRangeMin: event.priceRangeMin ?? undefined,
        priceRangeMax: event.priceRangeMax ?? undefined,
        notes: event.notes ?? undefined,
        source: event.source ?? undefined
      },
      create: {
        stockId: event.stockId,
        status: event.status,
        expectedDate: event.expectedDate ? new Date(event.expectedDate) : undefined,
        priceRangeMin: event.priceRangeMin ?? undefined,
        priceRangeMax: event.priceRangeMax ?? undefined,
        notes: event.notes ?? undefined,
        source: event.source ?? undefined
      }
    });

    return mapIpoEvent(record);
  }

  async findByStockId(stockId: string): Promise<IpoEventDto | null> {
    const record = await this.prisma.ipoEvent.findUnique({ where: { stockId } });
    return record ? mapIpoEvent(record) : null;
  }

  async listUpcoming(limit = 10): Promise<IpoEventDto[]> {
    const now = new Date();
    const records = await this.prisma.ipoEvent.findMany({
      where: {
        deletedAt: null,
        expectedDate: {
          gte: now
        }
      },
      orderBy: {
        expectedDate: "asc"
      },
      take: limit
    });

    return records.map(mapIpoEvent);
  }
}

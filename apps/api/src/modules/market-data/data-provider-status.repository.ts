import { Injectable } from "@nestjs/common";
import { Prisma, type DataProviderName, DataProviderState } from "@prisma/client";
import type { JsonValue } from "@acme/types";
import { PrismaService } from "../../prisma/prisma.service";
import type { DataProviderStatusDto } from "@acme/types";
import { mapDataProviderStatus } from "../../common/dto-mapper";
import type { MarketDataConfig } from "./market-data.config";

function toJson(data: unknown): Prisma.JsonValue | undefined {
  if (data === undefined) {
    return undefined;
  }

  return data as Prisma.JsonValue;
}

function readFailureCount(metadata: unknown): number {
  if (metadata && typeof metadata === "object" && "failureCount" in metadata) {
    const value = (metadata as { failureCount?: unknown }).failureCount;
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
  }

  return 0;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeMetadata(base: unknown, updates: Record<string, unknown>): Record<string, unknown> {
  const initial = isPlainObject(base) ? { ...base } : {};
  return { ...initial, ...updates };
}

@Injectable()
export class DataProviderStatusRepository {
  constructor(private readonly prisma: PrismaService, private readonly config: MarketDataConfig) {}

  async markOnline(provider: DataProviderName, latencyMs: number, metadata?: JsonValue): Promise<DataProviderStatusDto> {
    const existing = await this.prisma.dataProviderStatus.findUnique({ where: { provider } });
    const baseMetadata = existing?.metadata ?? {};
    const overrides = isPlainObject(metadata) ? metadata : {};
    const nextMetadata = mergeMetadata(baseMetadata, {
      failureCount: 0,
      lastSuccessAt: new Date().toISOString(),
      ...overrides
    });

    const record = await this.prisma.dataProviderStatus.upsert({
      where: { provider },
      create: {
        provider,
        status: DataProviderState.ONLINE,
        statusMessage: null,
        latencyMs,
        metadata: toJson(nextMetadata)
      },
      update: {
        status: DataProviderState.ONLINE,
        statusMessage: null,
        latencyMs,
        lastCheckedAt: new Date(),
        metadata: toJson(nextMetadata)
      }
    });

    return mapDataProviderStatus(record);
  }

  async markFailure(provider: DataProviderName, error: Error, latencyMs?: number, metadata?: JsonValue): Promise<DataProviderStatusDto> {
    const existing = await this.prisma.dataProviderStatus.findUnique({ where: { provider } });
    const failureCount = readFailureCount(existing?.metadata) + 1;
    const state = failureCount >= this.config.maxFailureBeforeOffline ? DataProviderState.OFFLINE : DataProviderState.DEGRADED;

    const overrides = {
      failureCount,
      lastError: {
        message: error.message,
        name: error.name,
        occurredAt: new Date().toISOString()
      }
    } as const;

    const mergeTarget = isPlainObject(metadata) ? mergeMetadata(metadata, overrides) : overrides;
    const nextMetadata = mergeMetadata(existing?.metadata, mergeTarget);

    const record = await this.prisma.dataProviderStatus.upsert({
      where: { provider },
      create: {
        provider,
        status: state,
        statusMessage: error.message,
        latencyMs: latencyMs ?? null,
        metadata: toJson(nextMetadata)
      },
      update: {
        status: state,
        statusMessage: error.message,
        latencyMs: latencyMs ?? null,
        lastCheckedAt: new Date(),
        metadata: toJson(nextMetadata)
      }
    });

    return mapDataProviderStatus(record);
  }

  async get(provider: DataProviderName): Promise<DataProviderStatusDto | null> {
    const record = await this.prisma.dataProviderStatus.findUnique({ where: { provider } });
    return record ? mapDataProviderStatus(record) : null;
  }
}

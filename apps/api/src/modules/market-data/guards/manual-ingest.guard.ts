import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable } from "@nestjs/common";
import type { Request } from "express";
import { MARKET_DATA_CONFIG } from "../market-data.config";
import type { MarketDataConfig } from "../market-data.config";

function extractHeaderToken(request: Request): string | undefined {
  const header = request.headers["x-market-data-token"] ?? request.headers["x-api-key"];
  if (Array.isArray(header)) {
    return header[0];
  }

  return header as string | undefined;
}

@Injectable()
export class ManualIngestGuard implements CanActivate {
  constructor(@Inject(MARKET_DATA_CONFIG) private readonly config: MarketDataConfig) {}

  canActivate(context: ExecutionContext): boolean {
    if (!this.config.manualIngestEnabled) {
      throw new ForbiddenException("Manual market data ingestion is disabled");
    }

    if (!this.config.manualIngestToken) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const token = extractHeaderToken(request);
    if (!token || token !== this.config.manualIngestToken) {
      throw new ForbiddenException("Invalid manual ingestion token");
    }

    return true;
  }
}

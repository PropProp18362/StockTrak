import { apiClient } from "./api-client";
import type { IPOListingDTO, IPOFilterOptions } from "./types";

export class IPOApiService {
  static async getIPOs(filters?: IPOFilterOptions): Promise<IPOListingDTO[]> {
    const params = new URLSearchParams();
    
    if (filters?.exchange?.length) {
      params.append("exchange", filters.exchange.join(","));
    }
    if (filters?.sector?.length) {
      params.append("sector", filters.sector.join(","));
    }
    if (filters?.status?.length) {
      params.append("status", filters.status.join(","));
    }
    if (filters?.dateRange) {
      params.append("startDate", filters.dateRange.start);
      params.append("endDate", filters.dateRange.end);
    }

    const response = await apiClient.get(`/api/ipos?${params.toString()}`);
    return response.data;
  }

  static async getIPOBySymbol(symbol: string): Promise<IPOListingDTO> {
    const response = await apiClient.get(`/api/ipos/${symbol}`);
    return response.data;
  }

  static async getExchanges(): Promise<string[]> {
    const response = await apiClient.get("/api/ipos/exchanges");
    return response.data;
  }

  static async getSectors(): Promise<string[]> {
    const response = await apiClient.get("/api/ipos/sectors");
    return response.data;
  }

  static async getHistoricalPerformance(limit = 30): Promise<IPOListingDTO[]> {
    const response = await apiClient.get(`/api/ipos/performance?limit=${limit}`);
    return response.data;
  }

  static async getAllocationTracker(): Promise<Array<{
    desk: string;
    commitments: number;
    status: string;
  }>> {
    const response = await apiClient.get("/api/ipos/allocation-tracker");
    return response.data;
  }
}
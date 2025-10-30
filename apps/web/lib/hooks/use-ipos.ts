"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IPOApiService } from "@acme/api-client";
import type { IPOListingDTO, IPOFilterOptions } from "@acme/api-client";

const IPO_KEYS = {
  all: ["ipos"] as const,
  lists: () => [...IPO_KEYS.all, "list"] as const,
  list: (filters?: IPOFilterOptions) => [...IPO_KEYS.lists(), filters] as const,
  details: () => [...IPO_KEYS.all, "detail"] as const,
  detail: (symbol: string) => [...IPO_KEYS.details(), symbol] as const,
  exchanges: () => [...IPO_KEYS.all, "exchanges"] as const,
  sectors: () => [...IPO_KEYS.all, "sectors"] as const,
  performance: () => [...IPO_KEYS.all, "performance"] as const,
  allocationTracker: () => [...IPO_KEYS.all, "allocation-tracker"] as const,
};

export function useIPOs(filters?: IPOFilterOptions) {
  return useQuery({
    queryKey: IPO_KEYS.list(filters),
    queryFn: () => IPOApiService.getIPOs(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useIPO(symbol: string) {
  return useQuery({
    queryKey: IPO_KEYS.detail(symbol),
    queryFn: () => IPOApiService.getIPOBySymbol(symbol),
    enabled: !!symbol,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useExchanges() {
  return useQuery({
    queryKey: IPO_KEYS.exchanges(),
    queryFn: () => IPOApiService.getExchanges(),
    staleTime: 60 * 60 * 1000, // 1 hour
  });
}

export function useSectors() {
  return useQuery({
    queryKey: IPO_KEYS.sectors(),
    queryFn: () => IPOApiService.getSectors(),
    staleTime: 60 * 60 * 1000, // 1 hour
  });
}

export function useHistoricalPerformance(limit = 30) {
  return useQuery({
    queryKey: [...IPO_KEYS.performance(), limit],
    queryFn: () => IPOApiService.getHistoricalPerformance(limit),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
}

export function useAllocationTracker() {
  return useQuery({
    queryKey: IPO_KEYS.allocationTracker(),
    queryFn: () => IPOApiService.getAllocationTracker(),
    refetchInterval: 30 * 1000, // Refresh every 30 seconds for real-time updates
    staleTime: 10 * 1000,
  });
}

export function useInvalidateIPOs() {
  const queryClient = useQueryClient();
  
  return {
    invalidateAll: () => queryClient.invalidateQueries({ queryKey: IPO_KEYS.all }),
    invalidateList: (filters?: IPOFilterOptions) => 
      queryClient.invalidateQueries({ queryKey: IPO_KEYS.list(filters) }),
    invalidateDetail: (symbol: string) => 
      queryClient.invalidateQueries({ queryKey: IPO_KEYS.detail(symbol) }),
  };
}
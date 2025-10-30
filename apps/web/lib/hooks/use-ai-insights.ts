"use client";

import { useEffect, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AIApiService, WebSocketManager } from "@acme/api-client";
import type { AIInsightDTO, AIRecommendationDTO, AIWebSocketEvent, UserPreferencesDTO } from "@acme/api-client";

const AI_KEYS = {
  all: ["ai"] as const,
  insights: () => [...AI_KEYS.all, "insights"] as const,
  insightsList: (category?: string, limit?: number) => [...AI_KEYS.insights(), category, limit] as const,
  recommendations: () => [...AI_KEYS.all, "recommendations"] as const,
  recommendationsList: (riskLevel?: string, timeframe?: string) => 
    [...AI_KEYS.recommendations(), riskLevel, timeframe] as const,
  analytics: () => [...AI_KEYS.all, "analytics"] as const,
  riskReturn: (symbol?: string) => [...AI_KEYS.analytics(), "risk-return", symbol] as const,
  narratives: () => [...AI_KEYS.all, "narratives"] as const,
  narrativeSummary: (timeframe?: string) => [...AI_KEYS.narratives(), "summary", timeframe] as const,
  comparisons: () => [...AI_KEYS.all, "comparisons"] as const,
  preferences: () => [...AI_KEYS.all, "preferences"] as const,
};

export function useAIInsights(category?: string, limit = 20) {
  return useQuery({
    queryKey: AI_KEYS.insightsList(category, limit),
    queryFn: () => AIApiService.getInsights(category, limit),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useAIRecommendations(riskLevel?: string, timeframe?: string) {
  return useQuery({
    queryKey: AI_KEYS.recommendationsList(riskLevel, timeframe),
    queryFn: () => AIApiService.getRecommendations(riskLevel, timeframe),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useRiskReturnAnalytics(symbol?: string) {
  return useQuery({
    queryKey: AI_KEYS.riskReturn(symbol),
    queryFn: () => AIApiService.getRiskReturnAnalytics(symbol),
    staleTime: 15 * 60 * 1000, // 15 minutes
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });
}

export function useNarrativeSummary(timeframe = "week") {
  return useQuery({
    queryKey: AI_KEYS.narrativeSummary(timeframe),
    queryFn: () => AIApiService.getNarrativeSummary(timeframe),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
}

export function useComparisonData(symbols: string[]) {
  return useQuery({
    queryKey: [...AI_KEYS.comparisons(), symbols.sort()],
    queryFn: () => AIApiService.getComparisonData(symbols),
    enabled: symbols.length > 0,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useUserPreferences() {
  return useQuery({
    queryKey: AI_KEYS.preferences(),
    queryFn: () => AIApiService.getUserPreferences(),
    staleTime: 60 * 60 * 1000, // 1 hour
  });
}

export function useUpdatePreferences() {
  const queryClient = useQueryClient();
  
  return async (preferences: Partial<UserPreferencesDTO>) => {
    const updated = await AIApiService.updateUserPreferences(preferences);
    queryClient.setQueryData(AI_KEYS.preferences(), updated);
    return updated;
  };
}

export function useAIWebSocket() {
  const queryClient = useQueryClient();
  const wsManager = new WebSocketManager(
    process.env.NEXT_PUBLIC_WS_URL || "wss://demo.auroramarkets.ai/ws"
  );

  const handleWebSocketMessage = useCallback((payload: AIWebSocketEvent) => {
    switch (payload.type) {
      case "insight": {
        queryClient.invalidateQueries({ queryKey: AI_KEYS.insights() });
        break;
      }
      case "recommendation": {
        queryClient.invalidateQueries({ queryKey: AI_KEYS.recommendations() });
        break;
      }
      case "alert": {
        // Handle alerts - could trigger toast notifications
        console.log("AI Alert received:", payload.data);
        break;
      }
    }
  }, [queryClient]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    wsManager.connect();
    const unsubscribe = wsManager.onMessage(handleWebSocketMessage);

    return () => {
      unsubscribe();
      wsManager.disconnect();
    };
  }, [handleWebSocketMessage, wsManager]);

  return wsManager;
}

export function useSaveInsight() {
  const queryClient = useQueryClient();
  
  return async (insightId: string) => {
    await AIApiService.saveInsight(insightId);
    // Optionally update local state or show success message
  };
}

export function useShareInsight() {
  return async (insightId: string, recipients?: string[]) => {
    return await AIApiService.shareInsight(insightId, recipients);
  };
}

export function useInvalidateAI() {
  const queryClient = useQueryClient();
  
  return {
    invalidateInsights: () => queryClient.invalidateQueries({ queryKey: AI_KEYS.insights() }),
    invalidateRecommendations: () => queryClient.invalidateQueries({ queryKey: AI_KEYS.recommendations() }),
    invalidatePreferences: () => queryClient.invalidateQueries({ queryKey: AI_KEYS.preferences() }),
  };
}
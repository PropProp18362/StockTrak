import { apiClient } from "./api-client";
import type { AIInsightDTO, AIRecommendationDTO, UserPreferencesDTO } from "./types";

export class AIApiService {
  static async getInsights(
    category?: string,
    limit = 20
  ): Promise<AIInsightDTO[]> {
    const params = new URLSearchParams();
    if (category) {
      params.append("category", category);
    }
    params.append("limit", limit.toString());

    const response = await apiClient.get(`/ai/insights?${params.toString()}`);
    return response.data;
  }

  static async getRecommendations(
    riskLevel?: string,
    timeframe?: string
  ): Promise<AIRecommendationDTO[]> {
    const params = new URLSearchParams();
    if (riskLevel) {
      params.append("riskLevel", riskLevel);
    }
    if (timeframe) {
      params.append("timeframe", timeframe);
    }

    const response = await apiClient.get(`/ai/recommendations?${params.toString()}`);
    return response.data;
  }

  static async getRiskReturnAnalytics(symbol?: string): Promise<{
    risk: number;
    return: number;
    sharpeRatio: number;
    volatility: number;
    maxDrawdown: number;
  }> {
    const params = new URLSearchParams();
    if (symbol) {
      params.append("symbol", symbol);
    }

    const response = await apiClient.get(`/ai/analytics/risk-return?${params.toString()}`);
    return response.data;
  }

  static async getNarrativeSummary(timeframe = "week"): Promise<{
    title: string;
    summary: string;
    keyPoints: string[];
    sentiment: "positive" | "negative" | "neutral";
    confidence: number;
  }> {
    const response = await apiClient.get(`/ai/narratives/summary?timeframe=${timeframe}`);
    return response.data;
  }

  static async getComparisonData(symbols: string[]): Promise<{
    symbols: string[];
    metrics: {
      [key: string]: {
        performance: number;
        risk: number;
        volume: number;
        marketCap: number;
      };
    };
  }> {
    const response = await apiClient.post("/ai/comparisons", { symbols });
    return response.data;
  }

  static async getUserPreferences(): Promise<UserPreferencesDTO> {
    const response = await apiClient.get("/ai/preferences");
    return response.data;
  }

  static async updateUserPreferences(preferences: Partial<UserPreferencesDTO>): Promise<UserPreferencesDTO> {
    const response = await apiClient.put("/ai/preferences", preferences);
    return response.data;
  }

  static async saveInsight(insightId: string): Promise<{ success: boolean }> {
    const response = await apiClient.post(`/ai/insights/${insightId}/save`);
    return response.data;
  }

  static async shareInsight(insightId: string, recipients?: string[]): Promise<{ success: boolean; shareUrl: string }> {
    const response = await apiClient.post(`/ai/insights/${insightId}/share`, { recipients });
    return response.data;
  }
}
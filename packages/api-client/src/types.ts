export type UUID = string & { readonly __brand: unique symbol };

export interface MarketPerformanceDTO {
  symbol: string;
  name: string;
  changePercent: number;
  price: number;
  volume: number;
}

export interface InsightDTO {
  id: string;
  category: "macro" | "equities" | "ipos" | "technology";
  title: string;
  summary: string;
  publishedAt: string;
}

export interface PortfolioAllocationDTO {
  sector: string;
  weight: number;
}

export interface SessionDTO {
  id: UUID;
  name: string;
  email: string;
  role: "investor" | "analyst" | "guest";
  avatarUrl: string;
  timezone: string;
  watchlist: MarketPerformanceDTO[];
  allocations: PortfolioAllocationDTO[];
}

export interface DashboardSnapshotDTO {
  totalValue: number;
  todaysGain: number;
  openPositions: number;
  volatilityIndex: number;
}

export interface IPOListingDTO {
  symbol: string;
  company: string;
  listingDate: string;
  priceRange: [number, number];
  leadUnderwriter: string;
  oversubscribed?: string;
  spotlight?: string;
  exchange?: string;
  sector?: string;
  status?: "upcoming" | "priced" | "listed";
  prospectusUrl?: string;
  estimatedMarketCap?: number;
  sharesOffered?: number;
}

export interface IPOFilterOptions {
  exchange?: string[];
  sector?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  status?: string[];
}

export interface AIInsightDTO {
  id: string;
  category: "recommendation" | "risk" | "opportunity" | "alert";
  title: string;
  summary: string;
  sentiment: "positive" | "negative" | "neutral";
  confidence: number; // 0-1
  actionable: boolean;
  publishedAt: string;
  expiresAt?: string;
  relatedSymbols?: string[];
}

export interface AIRecommendationDTO {
  id: string;
  type: "buy" | "sell" | "hold";
  symbol: string;
  targetPrice?: number;
  confidence: number;
  reasoning: string;
  riskLevel: "low" | "medium" | "high";
  timeframe: "short" | "medium" | "long";
  publishedAt: string;
}

export interface UserPreferencesDTO {
  id: string;
  investmentGoals: string[];
  riskTolerance: "conservative" | "moderate" | "aggressive";
  preferredSectors: string[];
  notificationSettings: {
    insights: boolean;
    ipos: boolean;
    recommendations: boolean;
    alerts: boolean;
  };
}

export interface AIWebSocketEvent {
  type: "insight" | "recommendation" | "alert";
  data: AIInsightDTO | AIRecommendationDTO;
  timestamp: string;
}

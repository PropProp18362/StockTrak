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
}

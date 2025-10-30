export interface NormalizedIpoEvent {
  id: string;
  source: string;
  sourceId: string;
  companyName: string;
  symbol: string;
  exchange: string | null;
  industry: string | null;
  status: string | null;
  currency: string | null;
  priceMin: number | null;
  priceMax: number | null;
  shareCount: number | null;
  expectedDealSize: number | null;
  listingDate: string | null;
  filingDate: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  raw: Record<string, unknown>;
}

export interface IpoQueryFilters {
  startDate?: string;
  endDate?: string;
  exchange?: string;
  industry?: string;
  status?: string;
}

export interface PaginationOptions {
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

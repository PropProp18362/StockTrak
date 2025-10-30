export type ISODateString = string;
export type UUID = string;
export type CurrencyCode = string;

type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

export enum Sentiment {
  BULLISH = "BULLISH",
  BEARISH = "BEARISH",
  NEUTRAL = "NEUTRAL"
}

export enum RecommendationAction {
  BUY = "BUY",
  SELL = "SELL",
  HOLD = "HOLD",
  WATCH = "WATCH"
}

export enum PredictionHorizon {
  INTRADAY = "INTRADAY",
  SHORT_TERM = "SHORT_TERM",
  MEDIUM_TERM = "MEDIUM_TERM",
  LONG_TERM = "LONG_TERM"
}

export enum IpoStatus {
  RUMORED = "RUMORED",
  FILED = "FILED",
  PRICED = "PRICED",
  LISTED = "LISTED",
  DELAYED = "DELAYED",
  WITHDRAWN = "WITHDRAWN"
}

export enum PreferenceKey {
  THEME = "THEME",
  LANGUAGE = "LANGUAGE",
  NOTIFICATIONS = "NOTIFICATIONS"
}

export enum DataProviderName {
  ALPHA_VANTAGE = "ALPHA_VANTAGE",
  POLYGON = "POLYGON",
  FINNHUB = "FINNHUB",
  IEX_CLOUD = "IEX_CLOUD",
  INTERNAL = "INTERNAL"
}

export enum DataProviderState {
  ONLINE = "ONLINE",
  DEGRADED = "DEGRADED",
  OFFLINE = "OFFLINE",
  MAINTENANCE = "MAINTENANCE"
}

export interface StockDto {
  id: UUID;
  symbol: string;
  name: string;
  exchange: string;
  currency: CurrencyCode;
  sector?: string | null;
  industry?: string | null;
  description?: string | null;
  isActive: boolean;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  deletedAt?: ISODateString | null;
}

export interface StockQuoteDto {
  id: UUID;
  stockId: UUID;
  timestamp: ISODateString;
  price: number;
  open?: number | null;
  high?: number | null;
  low?: number | null;
  volume?: number | null;
  createdAt: ISODateString;
}

export interface HistoricalPriceDto {
  id: UUID;
  stockId: UUID;
  date: ISODateString;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface IpoEventDto {
  id: UUID;
  stockId: UUID;
  status: IpoStatus;
  expectedDate?: ISODateString | null;
  priceRangeMin?: number | null;
  priceRangeMax?: number | null;
  notes?: string | null;
  source?: string | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  deletedAt?: ISODateString | null;
}

export interface WatchlistDto {
  id: UUID;
  userId: UUID;
  name: string;
  isDefault: boolean;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  deletedAt?: ISODateString | null;
}

export interface WatchlistItemDto {
  id: UUID;
  watchlistId: UUID;
  stockId: UUID;
  position: number;
  createdAt: ISODateString;
  deletedAt?: ISODateString | null;
}

export interface UserDto {
  id: UUID;
  email: string;
  displayName: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  deletedAt?: ISODateString | null;
}

export interface UserPreferenceDto {
  id: UUID;
  userId: UUID;
  key: PreferenceKey;
  value: JsonValue;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface AiRecommendationDto {
  id: UUID;
  insightId: UUID;
  userId?: UUID | null;
  action: RecommendationAction;
  rationale?: string | null;
  priority: number;
  createdAt: ISODateString;
  deletedAt?: ISODateString | null;
}

export interface AiInsightDto {
  id: UUID;
  stockId: UUID;
  summary: string;
  detail?: string | null;
  sentiment: Sentiment;
  confidence?: number | null;
  source?: string | null;
  generatedAt: ISODateString;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  deletedAt?: ISODateString | null;
  recommendations?: AiRecommendationDto[];
}

export interface AiPredictionDto {
  id: UUID;
  stockId: UUID;
  horizon: PredictionHorizon;
  expectedReturnBps?: number | null;
  projectedPrice?: number | null;
  confidence?: number | null;
  rationale?: string | null;
  generatedAt: ISODateString;
  validUntil?: ISODateString | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  deletedAt?: ISODateString | null;
}

export interface DataProviderStatusDto {
  id: UUID;
  provider: DataProviderName;
  status: DataProviderState;
  statusMessage?: string | null;
  latencyMs?: number | null;
  lastCheckedAt: ISODateString;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  metadata?: JsonValue;
}

export interface HealthConfigDto {
  apiBaseUrl: string;
  aiServiceUrl: string;
  websocketOrigins: string[];
}

export interface HealthResponseDto {
  status: "ok" | "error";
  service: string;
  timestamp: ISODateString;
  config: HealthConfigDto;
}

export interface CreateStockInput {
  symbol: string;
  name: string;
  exchange: string;
  currency: CurrencyCode;
  sector?: string | null;
  industry?: string | null;
  description?: string | null;
  isActive?: boolean;
}

export interface RecordStockQuoteInput {
  timestamp: ISODateString;
  price: number;
  open?: number | null;
  high?: number | null;
  low?: number | null;
  volume?: number | null;
}

export interface CreateHistoricalPriceInput {
  date: ISODateString;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number | null;
}

export interface UpsertIpoEventInput {
  stockId: UUID;
  status: IpoStatus;
  expectedDate?: ISODateString | null;
  priceRangeMin?: number | null;
  priceRangeMax?: number | null;
  notes?: string | null;
  source?: string | null;
}

export interface CreateAiRecommendationInput {
  action: RecommendationAction;
  rationale?: string | null;
  priority?: number;
  userId?: UUID | null;
}

export interface CreateAiInsightInput {
  stockId: UUID;
  summary: string;
  detail?: string | null;
  sentiment: Sentiment;
  confidence?: number | null;
  source?: string | null;
  generatedAt?: ISODateString;
  recommendations?: CreateAiRecommendationInput[];
}

export interface CreateAiPredictionInput {
  stockId: UUID;
  horizon: PredictionHorizon;
  expectedReturnBps?: number | null;
  projectedPrice?: number | null;
  confidence?: number | null;
  rationale?: string | null;
  generatedAt?: ISODateString;
  validUntil?: ISODateString | null;
}

export interface CreateWatchlistInput {
  userId: UUID;
  name: string;
  isDefault?: boolean;
}

export interface CreateWatchlistItemInput {
  watchlistId: UUID;
  stockId: UUID;
  position?: number;
}

export interface AiServiceRecommendationDto {
  symbol: string;
  action: RecommendationAction;
  rationale?: string | null;
  priority?: number;
  userId?: UUID | null;
}

export interface AiServiceInsightDto {
  symbol: string;
  summary: string;
  detail?: string | null;
  sentiment: Sentiment;
  confidence?: number | null;
  source?: string | null;
  generatedAt: ISODateString;
  recommendations?: AiServiceRecommendationDto[];
}

export interface AiServicePredictionDto {
  symbol: string;
  horizon: PredictionHorizon;
  expectedReturnBps?: number | null;
  projectedPrice?: number | null;
  confidence?: number | null;
  rationale?: string | null;
  generatedAt: ISODateString;
  validUntil?: ISODateString | null;
}

export interface FetchAiPredictionsResponse {
  predictions: AiServicePredictionDto[];
  generatedAt: ISODateString;
}

export interface FetchAiInsightsResponse {
  insights: AiServiceInsightDto[];
  generatedAt: ISODateString;
}

export interface FetchAiRecommendationsResponse {
  recommendations: AiServiceRecommendationDto[];
  generatedAt: ISODateString;
}

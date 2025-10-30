export interface StockQuoteDto {
  symbol: string;
  lastPrice: number;
  change: number;
  changePercent: number;
  updatedAt: string;
}

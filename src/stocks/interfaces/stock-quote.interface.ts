export interface StockQuote {
  symbol: string;
  companyName: string;
  lastPrice: number;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  volume: number;
  updatedAt: Date;
}

import { StockQuoteDto } from './stock-quote.dto';

export interface StockSummaryDto extends StockQuoteDto {
  companyName: string;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  volume: number;
}

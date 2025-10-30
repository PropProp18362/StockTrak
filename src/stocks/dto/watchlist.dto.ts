import { StockQuoteDto } from './stock-quote.dto';

export interface WatchlistDto {
  id: string;
  name: string;
  quotes: StockQuoteDto[];
}

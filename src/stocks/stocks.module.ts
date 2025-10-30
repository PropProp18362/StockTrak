import { Module } from '@nestjs/common';
import {
  DEFAULT_STOCK_GATEWAY_CONFIG,
  DEFAULT_STOCK_STREAM_CONFIG,
  STOCK_GATEWAY_CONFIG,
  STOCK_STREAM_CONFIG
} from './stocks.constants';
import { StockAuthService } from './stock-auth.service';
import { StocksController } from './stocks.controller';
import { StockQuotesGateway } from './stocks.gateway';
import { StockQuoteStreamService } from './stream/stock-quote-stream.service';
import { StocksService } from './stocks.service';

@Module({
  controllers: [StocksController],
  providers: [
    StockAuthService,
    StocksService,
    StockQuoteStreamService,
    StockQuotesGateway,
    {
      provide: STOCK_GATEWAY_CONFIG,
      useValue: DEFAULT_STOCK_GATEWAY_CONFIG
    },
    {
      provide: STOCK_STREAM_CONFIG,
      useValue: DEFAULT_STOCK_STREAM_CONFIG
    }
  ],
  exports: [StockAuthService, StocksService, StockQuoteStreamService]
})
export class StocksModule {}

import { Controller, Get, Param, Query } from '@nestjs/common';
import { StockSummaryDto } from './dto/stock-summary.dto';
import { WatchlistDto } from './dto/watchlist.dto';
import { StocksService } from './stocks.service';

@Controller('stocks')
export class StocksController {
  constructor(private readonly stocksService: StocksService) {}

  @Get(':symbol/summary')
  getSummary(@Param('symbol') symbol: string): StockSummaryDto {
    return this.stocksService.findSummary(symbol);
  }

  @Get('watchlist')
  getWatchlist(@Query('id') id?: string): WatchlistDto {
    return this.stocksService.getWatchlist(id ?? 'default');
  }
}

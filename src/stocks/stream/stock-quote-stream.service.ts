import { Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Observable, Subject } from 'rxjs';
import { StockStreamConfig, STOCK_STREAM_CONFIG } from '../stocks.constants';
import { StockQuote } from '../interfaces/stock-quote.interface';
import { StocksService } from '../stocks.service';

@Injectable()
export class StockQuoteStreamService implements OnModuleInit, OnModuleDestroy {
  private readonly subject = new Subject<StockQuote>();
  private simulationTimer?: NodeJS.Timeout;
  private readonly logger = new Logger(StockQuoteStreamService.name);

  constructor(
    private readonly stocksService: StocksService,
    @Inject(STOCK_STREAM_CONFIG) private readonly config: StockStreamConfig
  ) {}

  get quotes$(): Observable<StockQuote> {
    return this.subject.asObservable();
  }

  publish(quote: StockQuote): void {
    this.subject.next(quote);
  }

  emitQuote(symbol: string, lastPrice: number): StockQuote {
    const updated = this.stocksService.applyQuoteUpdate(symbol, lastPrice);
    this.publish(updated);
    return updated;
  }

  onModuleInit(): void {
    if (this.config.simulate) {
      this.startSimulation();
    }
  }

  onModuleDestroy(): void {
    this.stopSimulation();
    this.subject.complete();
  }

  startSimulation(): void {
    this.stopSimulation();
    this.logger.log('Starting in-memory quote simulation');
    this.simulationTimer = setInterval(() => {
      const quote = this.stocksService.mutateRandomQuote();
      this.publish(quote);
    }, this.config.simulationIntervalMs);
    if (typeof this.simulationTimer.unref === 'function') {
      this.simulationTimer.unref();
    }
  }

  stopSimulation(): void {
    if (this.simulationTimer) {
      clearInterval(this.simulationTimer);
      this.simulationTimer = undefined;
    }
  }
}

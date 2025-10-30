import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { StocksModule } from './stocks/stocks.module';

@Module({
  imports: [
    EventEmitterModule.forRoot({
      wildcard: false
    }),
    StocksModule
  ]
})
export class AppModule {}

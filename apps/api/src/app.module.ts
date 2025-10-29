import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { PrismaModule } from "./prisma/prisma.module";
import { StocksRepository } from "./modules/stocks/stocks.repository";
import { IpoRepository } from "./modules/ipo/ipo.repository";
import { InsightsRepository } from "./modules/insights/insights.repository";

@Module({
  imports: [PrismaModule],
  controllers: [AppController],
  providers: [AppService, StocksRepository, IpoRepository, InsightsRepository],
  exports: [StocksRepository, IpoRepository, InsightsRepository]
})
export class AppModule {}

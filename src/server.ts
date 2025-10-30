import express, { NextFunction, Request, Response } from 'express';

import { getDatabase } from './db/connection';
import { IpoRepository } from './db/ipoRepository';
import { createIpoRouter } from './routes/ipoRoutes';
import { FinnhubIpoProvider } from './providers/finnhubProvider';
import { IpoIngestionService } from './services/ipoIngestionService';
import { IpoDataProvider } from './providers/ipoDataProvider';

interface AppDependencies {
  repository?: IpoRepository;
  providers?: IpoDataProvider[];
  ingestionService?: IpoIngestionService;
  cacheTtlSeconds?: number;
}

export function createApp({
  repository,
  providers,
  ingestionService,
  cacheTtlSeconds
}: AppDependencies = {}) {
  const repo = repository ?? new IpoRepository(getDatabase());

  const service = ingestionService
    ? ingestionService
    : new IpoIngestionService(repo, providers ?? [new FinnhubIpoProvider()]);

  const app = express();
  app.use(express.json());

  app.get('/healthz', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/ipo', createIpoRouter({ repository: repo, ingestionService: service, cacheTtlSeconds }));

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ message: 'Unexpected error', detail: err.message });
  });

  return { app, repository: repo, ingestionService: service };
}

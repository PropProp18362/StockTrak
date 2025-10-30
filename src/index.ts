import { createApp } from './server';
import { startScheduler } from './scheduler';

const port = Number.parseInt(process.env.PORT ?? '4000', 10);
const { app, ingestionService } = createApp();

const server = app.listen(port, () => {
  console.log(`IPO service listening on port ${port}`);
});

const scheduler = startScheduler(ingestionService);

process.on('SIGTERM', () => {
  scheduler.stop();
  server.close(() => process.exit(0));
});

process.on('SIGINT', () => {
  scheduler.stop();
  server.close(() => process.exit(0));
});

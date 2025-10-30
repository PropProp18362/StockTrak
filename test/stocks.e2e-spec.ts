import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { io, Socket } from 'socket.io-client';
import * as request from 'supertest';
import { AddressInfo } from 'net';
import { AppModule } from '../src/app.module';
import { StockAuthService } from '../src/stocks/stock-auth.service';
import { StockQuoteStreamService } from '../src/stocks/stream/stock-quote-stream.service';

const waitForEvent = <T>(socket: Socket, event: string): Promise<T> =>
  new Promise((resolve) => {
    socket.once(event, (payload: T) => resolve(payload));
  });

describe('Stocks realtime API (e2e)', () => {
  let app: INestApplication;
  let httpServer: any;
  let baseUrl: string;
  let stream: StockQuoteStreamService;
  let authService: StockAuthService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule]
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
    await app.listen(0);

    httpServer = app.getHttpServer();
    const address = httpServer.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;

    stream = app.get(StockQuoteStreamService);
    stream.stopSimulation();
    authService = app.get(StockAuthService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /stocks/:symbol/summary returns consistent data', async () => {
    const response = await request(httpServer).get('/stocks/AAPL/summary').expect(200);
    expect(response.body).toMatchObject({
      symbol: 'AAPL',
      companyName: expect.any(String),
      lastPrice: expect.any(Number),
      change: expect.any(Number),
      changePercent: expect.any(Number),
      updatedAt: expect.any(String)
    });
  });

  it('GET /stocks/watchlist returns a watchlist snapshot', async () => {
    const response = await request(httpServer).get('/stocks/watchlist').expect(200);
    expect(response.body).toMatchObject({
      id: 'default',
      name: expect.any(String),
      quotes: expect.any(Array)
    });
    expect(response.body.quotes[0]).toMatchObject({
      symbol: expect.any(String),
      lastPrice: expect.any(Number)
    });
  });

  it('rejects websocket connections without a token', async () => {
    await expect(
      new Promise<void>((resolve, reject) => {
        const client = io(`${baseUrl}/stocks`, {
          transports: ['websocket'],
          forceNew: true,
          timeout: 5000
        });

        client.once('connect', () => {
          client.close();
          reject(new Error('Connection should have been rejected'));
        });

        client.once('connect_error', (error) => {
          expect(error.message).toBe('Unauthorized');
          client.close();
          resolve();
        });
      })
    ).resolves.toBeUndefined();
  });

  it('allows subscribing to a symbol and receives updates', async () => {
    const token = authService.getDefaultToken();
    const client = io(`${baseUrl}/stocks`, {
      transports: ['websocket'],
      forceNew: true,
      auth: { token }
    });

    await new Promise<void>((resolve, reject) => {
      client.once('connect', () => resolve());
      client.once('connect_error', (error) => reject(error));
    });

    const ackPromise = waitForEvent<{ type: string; action: string; symbol: string }>(
      client,
      'subscription:ack'
    );
    const initialPromise = waitForEvent<{ symbol: string }>(client, 'quote:initial');

    client.emit('subscribe', { type: 'symbol', symbol: 'AAPL' });

    const [ack, initial] = await Promise.all([ackPromise, initialPromise]);
    expect(ack).toMatchObject({ type: 'symbol', symbol: 'AAPL', action: 'subscribed' });
    expect(initial.symbol).toBe('AAPL');

    const updatePromise = waitForEvent<{ symbol: string; lastPrice: number }>(client, 'quote:update');
    const newPrice = 199.42;
    stream.emitQuote('AAPL', newPrice);

    const update = await updatePromise;
    expect(update.symbol).toBe('AAPL');
    expect(update.lastPrice).toBeCloseTo(Number(newPrice.toFixed(2))); // ensure rounding consistency

    const unsubscribeAck = waitForEvent<{ action: string; symbol: string }>(
      client,
      'subscription:ack'
    );
    client.emit('unsubscribe', { type: 'symbol', symbol: 'AAPL' });
    const unsubscribed = await unsubscribeAck;
    expect(unsubscribed).toMatchObject({ action: 'unsubscribed', symbol: 'AAPL' });

    client.close();
  });

  it('streams watchlist updates to subscribers', async () => {
    const token = authService.getDefaultToken();
    const client = io(`${baseUrl}/stocks`, {
      transports: ['websocket'],
      forceNew: true,
      auth: { token }
    });

    await new Promise<void>((resolve, reject) => {
      client.once('connect', () => resolve());
      client.once('connect_error', (error) => reject(error));
    });

    const initialPromise = waitForEvent<{ id: string }>(client, 'watchlist:initial');
    const ackPromise = waitForEvent<{ type: string; action: string; watchlistId: string }>(
      client,
      'subscription:ack'
    );

    client.emit('subscribe', { type: 'watchlist', watchlistId: 'default' });

    const [watchlist, ack] = await Promise.all([initialPromise, ackPromise]);
    expect(watchlist.id).toBe('default');
    expect(ack).toMatchObject({ type: 'watchlist', watchlistId: 'default', action: 'subscribed' });

    const updatePromise = waitForEvent<{ watchlistId: string; quote: { symbol: string } }>(
      client,
      'watchlist:update'
    );
    stream.emitQuote('GOOG', 141.23);

    const watchlistUpdate = await updatePromise;
    expect(watchlistUpdate.watchlistId).toBe('default');
    expect(watchlistUpdate.quote.symbol).toBe('GOOG');

    client.close();
  });
});

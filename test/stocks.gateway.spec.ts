import { Test, TestingModule } from '@nestjs/testing';
import { Subject } from 'rxjs';
import { Server, Socket } from 'socket.io';
import { StockQuotesGateway } from '../src/stocks/stocks.gateway';
import { StockQuoteStreamService } from '../src/stocks/stream/stock-quote-stream.service';
import { StocksService } from '../src/stocks/stocks.service';
import { StockAuthService } from '../src/stocks/stock-auth.service';
import { StockQuote } from '../src/stocks/interfaces/stock-quote.interface';
import { STOCK_GATEWAY_CONFIG } from '../src/stocks/stocks.constants';

describe('StockQuotesGateway', () => {
  let moduleRef: TestingModule;
  let gateway: StockQuotesGateway;
  let quotes$: Subject<StockQuote>;
  let stocksService: { [key: string]: jest.Mock };
  let client: Socket;
  let serverTo: jest.Mock;
  let symbolRoomEmit: jest.Mock;
  let watchlistRoomEmit: jest.Mock;

  beforeEach(async () => {
    quotes$ = new Subject<StockQuote>();
    stocksService = {
      getQuote: jest.fn().mockImplementation((symbol: string) => ({ symbol })),
      getQuoteDto: jest.fn().mockImplementation((symbol: string) => ({
        symbol,
        lastPrice: 101.23,
        change: 1.1,
        changePercent: 0.9,
        updatedAt: new Date().toISOString()
      })),
      getWatchlist: jest.fn().mockReturnValue({
        id: 'default',
        name: 'Tech Leaders',
        quotes: []
      }),
      getWatchlists: jest.fn().mockReturnValue([
        { id: 'default', name: 'Tech Leaders', symbols: ['AAPL'] }
      ])
    } as unknown as { [key: string]: jest.Mock };

    moduleRef = await Test.createTestingModule({
      providers: [
        StockQuotesGateway,
        { provide: StockQuoteStreamService, useValue: { quotes$: quotes$.asObservable() } },
        { provide: StocksService, useValue: stocksService },
        { provide: StockAuthService, useValue: { validateToken: jest.fn().mockReturnValue(true) } },
        {
          provide: STOCK_GATEWAY_CONFIG,
          useValue: {
            throttleMs: 0,
            heartbeatIntervalMs: 1000
          }
        }
      ]
    }).compile();

    gateway = moduleRef.get(StockQuotesGateway);

    symbolRoomEmit = jest.fn();
    watchlistRoomEmit = jest.fn();
    serverTo = jest.fn().mockImplementation((room: string) => {
      if (room.startsWith('symbol')) {
        return { emit: symbolRoomEmit };
      }
      return { emit: watchlistRoomEmit };
    });

    (gateway as unknown as { server: Partial<Server> }).server = { to: serverTo };

    client = {
      id: 'client-1',
      join: jest.fn().mockResolvedValue(undefined),
      leave: jest.fn().mockResolvedValue(undefined),
      emit: jest.fn(),
      rooms: new Set<string>(['client-1']) as any,
      handshake: { auth: {}, headers: {} },
      data: {}
    } as unknown as Socket;

    gateway.onModuleInit();
  });

  afterEach(async () => {
    quotes$.complete();
    gateway.onModuleDestroy();
    await moduleRef.close();
  });

  it('subscribes a client to a symbol room and emits initial payload', async () => {
    await gateway.handleSubscribe(client, { type: 'symbol', symbol: 'AAPL' });

    expect(stocksService.getQuote).toHaveBeenCalledWith('AAPL');
    expect(client.join).toHaveBeenCalledWith('symbol:AAPL');
    expect(client.emit).toHaveBeenCalledWith(
      'quote:initial',
      expect.objectContaining({ symbol: 'AAPL' })
    );
    expect(client.emit).toHaveBeenCalledWith(
      'subscription:ack',
      expect.objectContaining({ type: 'symbol', symbol: 'AAPL', action: 'subscribed' })
    );
  });

  it('emits watchlist updates when quotes arrive', async () => {
    const now = new Date();
    const quote: StockQuote = {
      symbol: 'AAPL',
      companyName: 'Apple Inc.',
      lastPrice: 190.12,
      open: 185,
      high: 191,
      low: 184,
      previousClose: 186,
      volume: 1000,
      updatedAt: now
    };

    quotes$.next(quote);
    await new Promise((resolve) => setTimeout(resolve, 5));

    expect(symbolRoomEmit).toHaveBeenCalledWith(
      'quote:update',
      expect.objectContaining({ symbol: 'AAPL' })
    );
    expect(watchlistRoomEmit).toHaveBeenCalledWith(
      'watchlist:update',
      expect.objectContaining({ watchlistId: 'default' })
    );
  });

  it('emits subscription error for invalid payloads', async () => {
    await gateway.handleSubscribe(client, { type: 'symbol' } as any);

    expect(client.emit).toHaveBeenCalledWith(
      'subscription:error',
      expect.objectContaining({ message: expect.stringContaining('Invalid') })
    );
    expect(client.join).not.toHaveBeenCalled();
  });

  it('unsubscribes from symbol rooms', async () => {
    (client.rooms as any).add('symbol:AAPL');
    await gateway.handleUnsubscribe(client, { type: 'symbol', symbol: 'AAPL' });

    expect(client.leave).toHaveBeenCalledWith('symbol:AAPL');
    expect(client.emit).toHaveBeenCalledWith(
      'subscription:ack',
      expect.objectContaining({ action: 'unsubscribed', symbol: 'AAPL' })
    );
  });
});

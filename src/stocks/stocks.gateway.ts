import { Inject, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer
} from '@nestjs/websockets';
import { groupBy, mergeMap, throttleTime } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { Server, Socket } from 'socket.io';
import { StockQuote } from './interfaces/stock-quote.interface';
import { StockQuoteStreamService } from './stream/stock-quote-stream.service';
import { StockAuthService } from './stock-auth.service';
import { StockGatewayConfig, STOCK_GATEWAY_CONFIG } from './stocks.constants';
import { StocksService } from './stocks.service';

interface SymbolSubscriptionPayload {
  type: 'symbol';
  symbol: string;
}

interface WatchlistSubscriptionPayload {
  type: 'watchlist';
  watchlistId: string;
}

interface UnsubscribePayload {
  type: 'symbol' | 'watchlist';
  symbol?: string;
  watchlistId?: string;
}

type SubscriptionPayload = SymbolSubscriptionPayload | WatchlistSubscriptionPayload;

const SYMBOL_ROOM_PREFIX = 'symbol';
const WATCHLIST_ROOM_PREFIX = 'watchlist';

@WebSocketGateway({
  namespace: '/stocks',
  cors: {
    origin: '*'
  }
})
export class StockQuotesGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect, OnModuleInit, OnModuleDestroy
{
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(StockQuotesGateway.name);
  private readonly heartbeatIntervals = new Map<string, NodeJS.Timeout>();
  private quoteSubscription?: Subscription;

  constructor(
    private readonly stream: StockQuoteStreamService,
    private readonly stocksService: StocksService,
    private readonly authService: StockAuthService,
    @Inject(STOCK_GATEWAY_CONFIG) private readonly gatewayConfig: StockGatewayConfig
  ) {}

  afterInit(server: Server): void {
    server.use((socket, next) => {
      const token = this.extractToken(socket);
      if (!this.authService.validateToken(token)) {
        this.logger.warn(`Rejecting socket connection ${socket.id}: unauthorized`);
        return next(new Error('Unauthorized'));
      }
      return next();
    });
  }

  onModuleInit(): void {
    this.subscribeToQuotes();
  }

  onModuleDestroy(): void {
    this.quoteSubscription?.unsubscribe();
    this.heartbeatIntervals.forEach((interval) => clearInterval(interval));
    this.heartbeatIntervals.clear();
  }

  handleConnection(client: Socket): void {
    this.logger.log(`Socket connected: ${client.id}`);
    client.emit('connection:ack', {
      heartbeatInterval: this.gatewayConfig.heartbeatIntervalMs,
      throttleMs: this.gatewayConfig.throttleMs
    });
    this.startHeartbeat(client);
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Socket disconnected: ${client.id}`);
    this.stopHeartbeat(client.id);
  }

  @SubscribeMessage('subscribe')
  async handleSubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: SubscriptionPayload
  ): Promise<void> {
    try {
      if (!payload || typeof payload !== 'object' || typeof payload.type !== 'string') {
        throw new Error('Invalid subscribe payload');
      }

      if (payload.type === 'symbol') {
        if (!payload.symbol) {
          throw new Error('Symbol is required for symbol subscriptions');
        }
        await this.subscribeToSymbol(client, payload.symbol);
        return;
      }

      if (payload.type === 'watchlist') {
        if (!payload.watchlistId) {
          throw new Error('watchlistId is required for watchlist subscriptions');
        }
        await this.subscribeToWatchlist(client, payload.watchlistId);
        return;
      }

      throw new Error(`Unsupported subscription type: ${(payload as SubscriptionPayload).type}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Subscription failed';
      this.logger.warn(`Subscription error for client ${client.id}: ${message}`);
      client.emit('subscription:error', {
        message,
        context: payload
      });
    }
  }

  @SubscribeMessage('unsubscribe')
  async handleUnsubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: UnsubscribePayload
  ): Promise<void> {
    const type = payload?.type;
    try {
      if (type === 'symbol' && payload.symbol) {
        await this.leaveRoom(client, this.symbolRoom(payload.symbol));
        client.emit('subscription:ack', { type: 'symbol', symbol: payload.symbol, action: 'unsubscribed' });
        return;
      }

      if (type === 'watchlist' && payload.watchlistId) {
        await this.leaveRoom(client, this.watchlistRoom(payload.watchlistId));
        client.emit('subscription:ack', {
          type: 'watchlist',
          watchlistId: payload.watchlistId,
          action: 'unsubscribed'
        });
        return;
      }

      throw new Error('Invalid unsubscribe payload');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unsubscribe failed';
      this.logger.warn(`Unsubscribe error for client ${client.id}: ${message}`);
      client.emit('subscription:error', {
        message,
        context: payload
      });
    }
  }

  @SubscribeMessage('heartbeat:ack')
  handleHeartbeatAck(@ConnectedSocket() client: Socket): void {
    client.data.lastHeartbeatAck = Date.now();
  }

  private subscribeToQuotes(): void {
    this.quoteSubscription = this.stream.quotes$
      .pipe(
        groupBy((quote) => quote.symbol),
        mergeMap((group$) =>
          group$.pipe(throttleTime(this.gatewayConfig.throttleMs, undefined, { leading: true, trailing: true }))
        )
      )
      .subscribe((quote) => this.broadcastQuote(quote));
  }

  private async subscribeToSymbol(client: Socket, symbol: string): Promise<void> {
    const normalized = symbol.trim().toUpperCase();
    this.stocksService.getQuote(normalized);
    const room = this.symbolRoom(normalized);
    await client.join(room);
    const snapshot = this.stocksService.getQuoteDto(normalized);
    client.emit('quote:initial', snapshot);
    client.emit('subscription:ack', {
      type: 'symbol',
      symbol: normalized,
      action: 'subscribed'
    });
  }

  private async subscribeToWatchlist(client: Socket, watchlistId: string): Promise<void> {
    const room = this.watchlistRoom(watchlistId);
    const watchlist = this.stocksService.getWatchlist(watchlistId);
    await client.join(room);
    client.emit('watchlist:initial', watchlist);
    client.emit('subscription:ack', {
      type: 'watchlist',
      watchlistId,
      action: 'subscribed'
    });
  }

  private broadcastQuote(quote: StockQuote): void {
    if (!this.server) {
      this.logger.warn('Socket server not ready; quote update skipped');
      return;
    }

    const payload = this.stocksService.getQuoteDto(quote.symbol);
    this.server.to(this.symbolRoom(quote.symbol)).emit('quote:update', payload);

    for (const watchlist of this.stocksService.getWatchlists()) {
      if (watchlist.symbols.includes(quote.symbol)) {
        this.server.to(this.watchlistRoom(watchlist.id)).emit('watchlist:update', {
          watchlistId: watchlist.id,
          quote: payload
        });
      }
    }
  }

  private startHeartbeat(client: Socket): void {
    this.stopHeartbeat(client.id);
    const interval = setInterval(() => {
      client.emit('heartbeat', {
        ts: new Date().toISOString()
      });
    }, this.gatewayConfig.heartbeatIntervalMs);
    if (typeof interval.unref === 'function') {
      interval.unref();
    }
    this.heartbeatIntervals.set(client.id, interval);
  }

  private stopHeartbeat(clientId: string): void {
    const interval = this.heartbeatIntervals.get(clientId);
    if (interval) {
      clearInterval(interval);
      this.heartbeatIntervals.delete(clientId);
    }
  }

  private async leaveRoom(client: Socket, room: string): Promise<void> {
    if (client.rooms.has(room)) {
      await client.leave(room);
    }
  }

  private symbolRoom(symbol: string): string {
    return `${SYMBOL_ROOM_PREFIX}:${symbol.toUpperCase()}`;
  }

  private watchlistRoom(watchlistId: string): string {
    return `${WATCHLIST_ROOM_PREFIX}:${watchlistId}`;
  }

  private extractToken(client: Socket): string | undefined {
    const { auth, headers, query } = client.handshake as {
      auth?: Record<string, unknown>;
      headers: Record<string, unknown>;
      query?: Record<string, unknown>;
    };

    if (auth && typeof auth.token === 'string') {
      return auth.token;
    }

    const queryToken = query?.token;
    if (typeof queryToken === 'string') {
      return queryToken;
    }

    const headerToken = headers['x-auth-token'];
    if (typeof headerToken === 'string') {
      return headerToken;
    }

    const authorization = headers['authorization'] ?? headers['Authorization'];
    if (typeof authorization === 'string' && authorization.startsWith('Bearer ')) {
      return authorization.slice('Bearer '.length);
    }

    return undefined;
  }
}

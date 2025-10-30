# Realtime Stock API

A lightweight NestJS service that exposes stock quote summaries over REST and delivers real-time streaming updates over WebSockets. Quotes are simulated in-memory but follow the same DTOs the frontend consumes, making it easy to swap in a database-backed implementation later.

## Getting started

```bash
pnpm install
pnpm start # starts the API on http://localhost:3000
```

During development you can run the automated test suite with:

```bash
pnpm test:api
```

## REST API

The API exposes REST endpoints that provide initial data prior to opening a socket connection.

| Method | Endpoint                    | Description                          |
| ------ | --------------------------- | ------------------------------------ |
| GET    | `/stocks/:symbol/summary`   | Returns the latest summary for a symbol (price, change, volume, etc.). |
| GET    | `/stocks/watchlist?id=...`  | Returns the quotes for a watchlist. `id` defaults to `default`. |

Example response for `GET /stocks/AAPL/summary`:

```json
{
  "symbol": "AAPL",
  "companyName": "Apple Inc.",
  "lastPrice": 182.32,
  "change": 1.82,
  "changePercent": 1.01,
  "open": 181.2,
  "high": 183.1,
  "low": 179.95,
  "previousClose": 180.5,
  "volume": 51234900,
  "updatedAt": "2024-10-30T00:00:00.000Z"
}
```

## WebSocket gateway

Real-time updates are delivered over a Socket.IO namespace at `/stocks`.

### Authenticating

Clients must provide the shared token (`demo-token` by default) during the handshake, using one of the following locations:

- `auth.token` in the Socket.IO client options
- `token` query parameter
- `Authorization: Bearer <token>` header
- `x-auth-token` header

Connections missing a valid token are rejected at handshake time.

### Events and payloads

All payloads follow the DTO shapes returned by REST endpoints.

| Direction | Event               | Payload                                                                 |
| --------- | ------------------- | ----------------------------------------------------------------------- |
| Server → Client | `connection:ack`     | `{ heartbeatInterval: number, throttleMs: number }`                     |
| Server → Client | `heartbeat`          | `{ ts: string }` timestamp in ISO format                                |
| Client → Server | `heartbeat:ack`      | No payload required (optional; enables server-side metrics)             |
| Client → Server | `subscribe`          | `{ type: 'symbol', symbol: 'AAPL' }` or `{ type: 'watchlist', watchlistId: 'default' }` |
| Server → Client | `subscription:ack`   | `{ type, action: 'subscribed'|'unsubscribed', symbol?, watchlistId? }`  |
| Server → Client | `subscription:error` | `{ message: string, context: any }`                                     |
| Server → Client | `quote:initial`      | `StockQuoteDto` snapshot for symbol subscriptions                       |
| Server → Client | `watchlist:initial`  | `WatchlistDto` snapshot for watchlist subscriptions                     |
| Server → Client | `quote:update`       | `StockQuoteDto` updates throttled per symbol                            |
| Server → Client | `watchlist:update`   | `{ watchlistId: string, quote: StockQuoteDto }`                          |
| Client → Server | `unsubscribe`        | Same payload shape as `subscribe`

### Subscription lifecycle

1. Establish the socket connection with the auth token.
2. Fetch initial data via REST (optional but recommended) for the same symbol/watchlist.
3. Emit `subscribe` with the target `{ type, symbol/watchlistId }`.
4. Wait for `subscription:ack` and the corresponding `quote:initial` or `watchlist:initial` snapshot.
5. Consume `quote:update`/`watchlist:update` events. Updates are throttled (default 500 ms) per symbol to respect rate limits.
6. Periodically respond to server `heartbeat` messages with `heartbeat:ack`. On disconnect, reconnect and re-send subscriptions.

## Heartbeats & reconnection

The server sends a `heartbeat` event every 15 seconds. Clients should:

- Reply with `heartbeat:ack` to indicate a healthy connection.
- Reconnect automatically if the connection drops and re-issue their `subscribe` events.

Since throttling ensures no more than two updates per second per symbol, clients can safely buffer updates during transient network issues.

## Testing coverage

The repository includes:

- **Unit tests** for the WebSocket gateway covering subscription and broadcast behaviours.
- **End-to-end tests** (`pnpm test:api`) that exercise REST endpoints and real socket clients using `supertest` and `socket.io-client`.

These tests verify handshake authentication, subscription lifecycles, and broadcasting semantics.

import type { QuoteTile } from '@/types';
import { getMockBackend } from '@/mocks/mockBackend';

export type QuoteCallback = (quote: QuoteTile) => void;

const WS_PATH = (import.meta as any)?.env?.VITE_WS_URL ?? 'ws://localhost:4000/ws/quotes';

class QuoteStreamingClient {
  private websocket: WebSocket | null = null;
  private listeners: Map<string, Set<QuoteCallback>> = new Map();
  private pendingSubscriptions: Set<string> = new Set();
  private reconnectTimeout: number | null = null;
  private manualClose = false;

  private get backend() {
    return getMockBackend();
  }

  constructor() {
    if (!this.backend && typeof window !== 'undefined') {
      this.ensureConnection();
    }
  }

  subscribe(symbol: string, callback: QuoteCallback): () => void {
    if (this.backend) {
      return this.backend.subscribe(symbol, callback);
    }

    const set = this.listeners.get(symbol) ?? new Set();
    set.add(callback);
    this.listeners.set(symbol, set);
    this.pendingSubscriptions.add(symbol);
    this.sendSubscriptionUpdate();

    return () => {
      const listeners = this.listeners.get(symbol);
      if (!listeners) return;
      listeners.delete(callback);
      if (listeners.size === 0) {
        this.listeners.delete(symbol);
        this.pendingSubscriptions.add(symbol);
        this.sendSubscriptionUpdate();
      }
    };
  }

  close() {
    this.manualClose = true;
    if (this.websocket) {
      this.websocket.close();
    }
    if (this.reconnectTimeout) {
      window.clearTimeout(this.reconnectTimeout);
    }
  }

  private ensureConnection() {
    if (this.websocket || typeof window === 'undefined') return;
    this.websocket = new WebSocket(WS_PATH);
    this.websocket.addEventListener('open', () => this.handleOpen());
    this.websocket.addEventListener('close', () => this.handleClose());
    this.websocket.addEventListener('error', () => this.handleClose());
    this.websocket.addEventListener('message', (event) => this.handleMessage(event));
  }

  private handleOpen() {
    if (this.pendingSubscriptions.size > 0) {
      this.flushSubscriptions();
    }
  }

  private handleClose() {
    this.websocket = null;
    if (this.manualClose) return;
    if (this.reconnectTimeout) {
      window.clearTimeout(this.reconnectTimeout);
    }
    this.reconnectTimeout = window.setTimeout(() => {
      this.ensureConnection();
      if (this.listeners.size > 0) {
        this.pendingSubscriptions = new Set([...this.listeners.keys()]);
        this.flushSubscriptions();
      }
    }, 1500);
  }

  private handleMessage(event: MessageEvent) {
    try {
      const payload = JSON.parse(event.data) as QuoteTile;
      const listeners = this.listeners.get(payload.symbol);
      if (!listeners) return;
      listeners.forEach((listener) => listener(payload));
    } catch (error) {
      console.warn('[QuoteStreaming] failed to parse message', error);
    }
  }

  private flushSubscriptions() {
    if (!this.websocket || this.websocket.readyState !== WebSocket.OPEN || this.pendingSubscriptions.size === 0) {
      return;
    }
    const message = {
      type: 'subscription:update',
      symbols: Array.from(this.pendingSubscriptions)
    };
    this.websocket.send(JSON.stringify(message));
    this.pendingSubscriptions.clear();
  }

  private sendSubscriptionUpdate() {
    if (this.backend) return;
    if (!this.websocket) {
      this.ensureConnection();
    }
    this.flushSubscriptions();
  }
}

export const quoteStreamingClient = new QuoteStreamingClient();

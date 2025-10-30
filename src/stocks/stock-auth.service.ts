import { Injectable } from '@nestjs/common';

@Injectable()
export class StockAuthService {
  private readonly tokens = new Set<string>([
    process.env.STOCKS_SOCKET_TOKEN ?? 'demo-token'
  ]);

  validateToken(token?: string | null): boolean {
    if (!token) {
      return false;
    }
    return this.tokens.has(token);
  }

  getDefaultToken(): string {
    const iterator = this.tokens.values().next();
    if (!iterator.value) {
      throw new Error('No authentication tokens configured');
    }
    return iterator.value;
  }
}

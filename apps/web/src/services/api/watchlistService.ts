import type { Watchlist } from '@/types';
import { apiClient } from './apiClient';

export const watchlistService = {
  async fetchAll() {
    return apiClient.get<Watchlist[]>('/watchlists');
  },
  async create(name: string) {
    return apiClient.post<Watchlist>('/watchlists', { name });
  },
  async rename(id: string, name: string) {
    return apiClient.patch<Watchlist>(`/watchlists/${id}`, { name });
  },
  async remove(id: string) {
    return apiClient.delete<Watchlist>(`/watchlists/${id}`);
  },
  async addSymbol(watchlistId: string, symbol: string) {
    return apiClient.post<Watchlist>(`/watchlists/${watchlistId}/symbols`, { symbol });
  },
  async removeSymbol(watchlistId: string, symbol: string) {
    return apiClient.delete<Watchlist>(`/watchlists/${watchlistId}/symbols/${symbol}`);
  }
};

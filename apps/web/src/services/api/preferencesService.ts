import type { UserPreferences } from '@/types';
import { apiClient } from './apiClient';

export const preferencesService = {
  fetch() {
    return apiClient.get<UserPreferences>('/preferences');
  },
  update(patch: Partial<UserPreferences>) {
    return apiClient.patch<UserPreferences>('/preferences', patch);
  }
};

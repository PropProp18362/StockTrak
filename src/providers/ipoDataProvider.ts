import { NormalizedIpoEvent } from '../types';

export interface SyncContext {
  now: Date;
}

export interface IpoDataProvider {
  readonly name: string;
  fetchUpcoming(context: SyncContext): Promise<NormalizedIpoEvent[]>;
}

import cron, { ScheduledTask } from 'node-cron';

import { DAILY_CRON, ENABLE_SCHEDULER, INTRADAY_CRON } from './config';
import { IpoIngestionService } from './services/ipoIngestionService';

export interface SchedulerHandle {
  stop(): void;
}

export function startScheduler(service: IpoIngestionService): SchedulerHandle {
  if (!ENABLE_SCHEDULER) {
    return { stop: () => undefined };
  }

  const tasks: ScheduledTask[] = [];

  const daily = cron.schedule(DAILY_CRON, () => {
    service
      .syncUpcoming({ reason: 'daily-cron' })
      .catch((error) => console.error('Daily IPO sync failed', error));
  });
  tasks.push(daily);

  const intraday = cron.schedule(INTRADAY_CRON, () => {
    service
      .syncUpcoming({ reason: 'intraday-cron' })
      .catch((error) => console.error('Intraday IPO sync failed', error));
  });
  tasks.push(intraday);

  return {
    stop: () => {
      tasks.forEach((task) => task.stop());
    }
  };
}

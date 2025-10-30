import clsx from 'clsx';
import type { HTMLAttributes } from 'react';

export const Skeleton = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={clsx('shimmer rounded-lg bg-white/5', className)} {...props} />
);

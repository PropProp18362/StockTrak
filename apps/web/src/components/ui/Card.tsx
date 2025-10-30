import clsx from 'clsx';
import type { HTMLAttributes } from 'react';

export const Card = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={clsx(
      'tile relative overflow-hidden border border-white/5 bg-surface/80 backdrop-blur-lg',
      className
    )}
    {...props}
  />
);

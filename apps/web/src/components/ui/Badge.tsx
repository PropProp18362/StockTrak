import clsx from 'clsx';
import type { HTMLAttributes } from 'react';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'positive' | 'negative' | 'neutral' | 'accent';
}

export const Badge = ({ tone = 'neutral', className, children, ...props }: BadgeProps) => (
  <span
    className={clsx(
      'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide',
      {
        positive: 'bg-emerald-500/20 text-emerald-300',
        negative: 'bg-rose-500/20 text-rose-300',
        neutral: 'bg-white/10 text-white/70',
        accent: 'bg-accent/20 text-accent'
      }[tone],
      className
    )}
    {...props}
  >
    {children}
  </span>
);

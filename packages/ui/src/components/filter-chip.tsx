"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../lib/cn";

const filterChipVariants = cva(
  "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-60 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "border-white/20 bg-white/5 text-foreground/80 hover:border-white/40 hover:bg-white/10 hover:text-foreground",
        active:
          "border-primary/50 bg-primary/20 text-primary shadow-[0_0_20px_-4px_rgba(129,140,248,0.3)] hover:border-primary/60 hover:bg-primary/25"
      },
      size: {
        sm: "px-2.5 py-1 text-xs",
        md: "px-3 py-1.5 text-sm",
        lg: "px-4 py-2 text-base"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "md"
    }
  }
);

export interface FilterChipProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof filterChipVariants> {
  active?: boolean;
}

export const FilterChip = React.forwardRef<HTMLButtonElement, FilterChipProps>(
  ({ className, variant, size, active, ...props }, ref) => {
    return (
      <button
        ref={ref}
        data-cy="filter-chip"
        data-variant={variant}
        data-active={active}
        className={cn(filterChipVariants({ variant: active ? "active" : variant, size }), className)}
        {...props}
      />
    );
  }
);
FilterChip.displayName = "FilterChip";
"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg border border-transparent px-4 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-to-r from-primary/90 via-primary to-primary/80 text-primary-foreground shadow-glow hover:shadow-[0_15px_45px_rgba(129,140,248,0.35)]",
        subtle:
          "bg-glass text-foreground/90 border border-white/10 hover:border-white/20 hover:shadow-[0_16px_44px_-24px_rgba(15,23,42,0.45)]",
        outline:
          "border border-white/20 bg-transparent text-foreground hover:border-white/40 hover:bg-white/5",
        ghost: "bg-transparent text-foreground hover:bg-primary/10 hover:text-primary",
        accent:
          "bg-gradient-to-r from-accent/80 via-accent to-primary/70 text-primary-foreground shadow-[0_20px_60px_-25px_rgba(56,189,248,0.65)] hover:shadow-[0_22px_72px_-18px_rgba(129,140,248,0.55)]"
      },
      size: {
        sm: "h-9 px-3 text-xs",
        md: "h-11 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10 p-0"
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "md"
    }
  }
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot : "button";

    return (
      <Component ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
    );
  }
);
Button.displayName = "Button";

export const buttonStyles = buttonVariants;

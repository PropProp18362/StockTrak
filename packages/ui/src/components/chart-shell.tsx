"use client";

import * as React from "react";
import { motion } from "framer-motion";

import { cn } from "../lib/cn";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";

export interface ChartShellProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function ChartShell({ title, description, action, children, className }: ChartShellProps) {
  return (
    <Card translucent className={cn("overflow-hidden", className)}>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle className="text-lg text-foreground/95">{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </div>
        {action}
      </CardHeader>
      <CardContent className="relative min-h-[240px] overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-0 dark:bg-slate-900/40">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative h-full w-full"
        >
          <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(129,140,248,0.08)_0%,rgba(14,165,233,0.08)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,hsl(var(--color-primary)/0.25),transparent_65%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(#ffffff0f_1px,transparent_1px),linear-gradient(90deg,#ffffff0f_1px,transparent_1px)] bg-[size:40px_40px] opacity-60" />
          <div className="absolute inset-0 mix-blend-overlay" />
          <div className="relative h-full w-full p-6">
            {children ?? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Chart content placeholder
              </div>
            )}
          </div>
        </motion.div>
      </CardContent>
    </Card>
  );
}

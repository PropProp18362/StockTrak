"use client";

import { Fragment, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, TrendingDown, TrendingUp } from "lucide-react";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  ChartShell,
  Skeleton
} from "@acme/ui";

import { useSession } from "../lib/hooks/use-session";

const metrics = [
  {
    label: "Portfolio Value",
    value: "$2.84M",
    change: "+3.6%",
    positive: true,
    sparkline: [56, 62, 58, 74, 80, 90, 102]
  },
  {
    label: "Intraday Alpha",
    value: "+186 bps",
    change: "High confidence",
    positive: true,
    sparkline: [32, 34, 38, 46, 52, 64, 72]
  },
  {
    label: "Risk Utilization",
    value: "62%",
    change: "Within guardrails",
    positive: true,
    sparkline: [82, 80, 76, 68, 64, 62, 60]
  }
];

const motions = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 }
};

export function DashboardOverview() {
  const { data: session, isLoading } = useSession();

  const watchlist = useMemo(() => session?.watchlist ?? [], [session?.watchlist]);

  return (
    <div className="space-y-12">
      <section className="grid gap-6 md:grid-cols-3">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            className="h-full"
            initial={motions.initial}
            animate={motions.animate}
            transition={{ duration: 0.45, delay: index * 0.05, ease: "easeOut" }}
          >
            <Card translucent className="h-full">
              <CardHeader className="flex flex-row items-start justify-between">
                <div>
                  <CardDescription>{metric.label}</CardDescription>
                  <CardTitle className="mt-1 text-3xl font-semibold text-foreground">
                    {metric.value}
                  </CardTitle>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-primary">
                  Live
                </span>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="flex items-center gap-2 text-sm text-primary">
                  {metric.positive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  <span>{metric.change}</span>
                </div>
                <div className="flex h-16 items-end gap-1">
                  {metric.sparkline.map((value) => (
                    <span
                      key={value}
                      className="w-full rounded-full bg-gradient-to-t from-primary/15 via-primary/40 to-primary/70"
                      style={{ height: `${value}%` }}
                    />
                  ))}
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="ghost" size="sm" className="gap-2 text-xs uppercase tracking-[0.32em] text-muted-foreground">
                  View signal
                  <ArrowUpRight className="h-3 w-3" />
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </section>

      <section className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <ChartShell title="Capital velocity" description="Adaptive signals blended from cross-venue insights">
          <div className="flex h-full w-full flex-col justify-between gap-6">
            <div className="grid grid-cols-12 gap-3">
              {[
                { label: "Asia", color: "rgba(129,140,248,0.6)" },
                { label: "Europe", color: "rgba(14,165,233,0.6)" },
                { label: "Americas", color: "rgba(244,114,182,0.6)" }
              ].map((region, idx) => (
                <Fragment key={region.label}>
                  <span className="col-span-2 text-[10px] font-medium uppercase tracking-[0.3em] text-muted-foreground">
                    {region.label}
                  </span>
                  <div className="col-span-10 flex gap-2">
                    {Array.from({ length: 6 }).map((_, pointIdx) => (
                      <motion.div
                        key={`${idx}-${pointIdx}`}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: pointIdx * 0.08 }}
                        className="h-12 flex-1 rounded-full"
                        style={{
                          background: `linear-gradient(180deg, ${region.color}, rgba(255,255,255,0.05))`,
                          filter: "drop-shadow(0 12px 24px rgba(129,140,248,0.28))"
                        }}
                      />
                    ))}
                  </div>
                </Fragment>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-4 text-xs text-muted-foreground">
              <div>
                <p className="font-semibold text-foreground">Liquidity corridors</p>
                <p>Optimized routing increased execution quality by 12.8% today.</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Volatility posture</p>
                <p>Dynamic hedging keeps drawdowns under the 5th percentile threshold.</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Momentum spread</p>
                <p>High-signal equities leading with 4.6x average basis point capture.</p>
              </div>
            </div>
          </div>
        </ChartShell>

        <Card translucent className="flex flex-col gap-4">
          <CardHeader>
            <CardTitle>Tonight&apos;s focus</CardTitle>
            <CardDescription>Autonomous summary of the most actionable catalysts.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {["AI-edge compute", "Sustainable aviation", "Advanced energy storage"].map((topic) => (
              <div key={topic} className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm shadow-[0_24px_40px_-28px_rgba(56,189,248,0.45)] backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.4em] text-primary/80">Signal</p>
                <p className="mt-2 font-semibold text-foreground">{topic}</p>
                <p className="mt-1 text-muted-foreground">
                  We highlight the strongest asymmetric setups with curated order flow and analyst commentary.
                </p>
              </div>
            ))}
          </CardContent>
          <CardFooter>
            <Button variant="accent" size="sm">
              Launch playbook
            </Button>
          </CardFooter>
        </Card>
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <Card translucent>
          <CardHeader>
            <CardTitle>Curated watchlist</CardTitle>
            <CardDescription>High-conviction names with live momentum scoring.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <ul className="space-y-3 text-sm">
                {watchlist.map((entry) => (
                  <li
                    key={entry.symbol}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xl"
                  >
                    <div>
                      <p className="font-semibold text-foreground">{entry.symbol}</p>
                      <p className="text-xs text-muted-foreground">{entry.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">${entry.price.toLocaleString()}</p>
                      <p className={entry.changePercent >= 0 ? "text-emerald-400" : "text-rose-400"}>
                        {entry.changePercent >= 0 ? "+" : ""}
                        {entry.changePercent.toFixed(2)}%
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card translucent>
          <CardHeader>
            <CardTitle>Alpha runway</CardTitle>
            <CardDescription>Projected momentum captures over the next 72 hours.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {[
              {
                label: "Discretionary momentum",
                value: "83%",
                description: "Signals aligned across 5 venues",
                gradient: "linear-gradient(135deg, rgba(129,140,248,0.8), rgba(56,189,248,0.7))"
              },
              {
                label: "Quant strategies",
                value: "68%",
                description: "Model confidence improving 8% week over week",
                gradient: "linear-gradient(135deg, rgba(244,114,182,0.8), rgba(129,140,248,0.6))"
              },
              {
                label: "Macro overlays",
                value: "52%",
                description: "Hedging bias lifted after macro re-pricing",
                gradient: "linear-gradient(135deg, rgba(16,185,129,0.8), rgba(56,189,248,0.6))"
              }
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-[0_24px_44px_-28px_rgba(88,86,214,0.48)] backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <p className="text-foreground">{item.label}</p>
                  <span className="text-lg font-semibold text-primary">{item.value}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <span className="block h-full w-full rounded-full" style={{ background: item.gradient }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

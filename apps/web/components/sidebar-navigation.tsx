"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  LayoutDashboard,
  Lightbulb,
  LineChart,
  Settings,
  X
} from "lucide-react";

import { Button, cn } from "@acme/ui";

import { useUIStore } from "../lib/stores/ui-store";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Markets", href: "/markets", icon: LineChart },
  { label: "IPOs", href: "/ipos", icon: BarChart3 },
  { label: "Insights", href: "/insights", icon: Lightbulb },
  { label: "Settings", href: "/settings", icon: Settings }
];

function NavigationLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname?.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all",
              isActive
                ? "bg-white/90 text-slate-900 shadow-[0_18px_42px_rgba(129,140,248,0.28)] dark:bg-slate-900/80 dark:text-white"
                : "text-foreground/70 hover:bg-white/60 hover:text-foreground dark:hover:bg-white/10"
            )}
          >
            <Icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-foreground/50")} />
            <span>{item.label}</span>
            {isActive ? (
              <motion.span
                layoutId="nav-glow"
                className="absolute inset-0 -z-10 rounded-xl bg-primary/15"
                transition={{ type: "spring", stiffness: 250, damping: 28 }}
              />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

export function SidebarNavigation() {
  const { sidebarOpen, toggleSidebar } = useUIStore();

  return (
    <>
      <aside className="glass-surface fixed inset-y-0 left-0 z-30 hidden w-72 flex-col gap-8 border-r border-white/10 bg-gradient-to-b from-white/70 to-white/20 px-6 py-10 shadow-glow backdrop-blur-2xl dark:from-slate-900/80 dark:to-slate-900/40 lg:flex">
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-[0.4em] text-primary/80">Aurora</div>
          <h1 className="text-2xl font-semibold text-foreground">Aurora Markets</h1>
          <p className="text-sm text-muted-foreground">
            Navigate premium analytics, curated watchlists, and luminous market intelligence.
          </p>
        </div>
        <NavigationLinks />
        <div className="mt-auto space-y-4 rounded-2xl border border-white/10 bg-white/40 p-5 text-sm shadow-[0_30px_60px_-35px_rgba(129,140,248,0.6)] backdrop-blur-2xl dark:bg-slate-900/60">
          <p className="font-semibold text-foreground">Upgrade to Aurora X</p>
          <p className="text-muted-foreground">
            Unlock multi-venue routing, IPO allocations, and institutional-grade analytics.
          </p>
          <Button variant="accent" size="sm">
            Start trial
          </Button>
        </div>
      </aside>

      <AnimatePresence>
        {sidebarOpen ? (
          <>
            <motion.div
              key="overlay"
              className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => toggleSidebar(false)}
            />
            <motion.aside
              key="mobile-sidebar"
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col gap-8 border-r border-white/10 bg-white/80 px-6 py-8 shadow-2xl backdrop-blur-2xl dark:bg-slate-900/80 lg:hidden"
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: "spring", damping: 30, stiffness: 260 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.4em] text-primary/80">Aurora</p>
                  <p className="text-lg font-semibold">Aurora Markets</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => toggleSidebar(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <NavigationLinks onNavigate={() => toggleSidebar(false)} />
              <div className="mt-auto space-y-4 rounded-2xl border border-white/10 bg-white/40 p-5 text-sm shadow-[0_30px_60px_-35px_rgba(129,140,248,0.6)] backdrop-blur-2xl dark:bg-slate-900/60">
                <p className="font-semibold text-foreground">Upgrade to Aurora X</p>
                <p className="text-muted-foreground">
                  Unlock institutional research, real-time signals, and curated workflows.
                </p>
                <Button variant="primary" size="sm" className="w-full">
                  Request demo
                </Button>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}

"use client";

import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { Menu, Moon, Search, Sun } from "lucide-react";

import { Button, Card, CardContent, CardDescription, CardTitle, useToast } from "@acme/ui";

import { useSession } from "../lib/hooks/use-session";
import { useAnalytics } from "../providers/analytics-provider";
import { useUIStore } from "../lib/stores/ui-store";

export function TopNavigationBar() {
  const { setTheme, resolvedTheme } = useTheme();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const { data: session } = useSession();
  const toast = useToast();
  const analytics = useAnalytics();
  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    analytics.track({ name: "top_nav_render" });
  }, [analytics]);

  const allocations = useMemo(() => session?.allocations ?? [], [session?.allocations]);

  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-20 items-center border-b border-white/10 bg-white/50 px-4 backdrop-blur-2xl dark:bg-slate-950/40 sm:px-6 lg:left-72 lg:px-10">
      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => toggleSidebar(!sidebarOpen)}>
            <Menu className="h-5 w-5" />
          </Button>
          <div className="relative hidden items-center gap-2 rounded-full border border-white/20 bg-white/70 px-4 py-2 text-sm text-muted-foreground shadow-[0_20px_48px_-28px_rgba(88,86,214,0.45)] backdrop-blur-xl dark:bg-slate-900/70 md:flex">
            <Search className="h-4 w-4 text-muted-foreground" />
            <span>Search tickers, sectors, or analysts…</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            <motion.div
              key={isDark ? "moon" : "sun"}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </motion.div>
          </Button>

          <Card className="hidden items-center gap-4 rounded-2xl border-white/20 bg-white/70 px-4 py-3 text-left shadow-[0_30px_60px_-35px_rgba(88,86,214,0.5)] backdrop-blur-xl dark:bg-slate-900/70 md:flex">
            <CardContent className="flex flex-row items-center gap-4 p-0">
              <div className="h-12 w-12 overflow-hidden rounded-full border border-white/40 bg-primary/20 shadow-inner shadow-[0_10px_25px_rgba(129,140,248,0.35)]">
                <motion.img
                  key={session?.avatarUrl}
                  src={session?.avatarUrl ?? "https://avatars.dicebear.com/api/initials/Aurora.svg"}
                  alt={session?.name ?? "Aurora user"}
                  className="h-full w-full object-cover"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
              <div className="flex flex-col">
                <CardTitle className="text-base font-semibold text-foreground">
                  {session?.name ?? "Aurora Guest"}
                </CardTitle>
                <CardDescription className="text-xs uppercase tracking-[0.28em] text-primary">
                  {session?.role ?? "Guest"}
                </CardDescription>
              </div>
            </CardContent>
          </Card>

          <Button
            variant="accent"
            size="sm"
            onClick={() =>
              toast({
                title: "Action center",
                description: "A curated command center is launching soon.",
                variant: "default"
              })
            }
          >
            Command Center
          </Button>
        </div>
      </div>
      {allocations.length ? (
        <motion.div
          className="absolute bottom-0 left-0 right-0 hidden h-1.5 overflow-hidden rounded-full bg-white/20 sm:block"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="flex h-full w-full">
            {allocations.map((allocation) => (
              <div
                key={allocation.sector}
                className="h-full"
                style={{
                  width: `${Math.round(allocation.weight * 100)}%`,
                  background: "linear-gradient(135deg, rgba(129,140,248,0.9), rgba(14,165,233,0.7))"
                }}
              />
            ))}
          </div>
        </motion.div>
      ) : null}
    </header>
  );
}

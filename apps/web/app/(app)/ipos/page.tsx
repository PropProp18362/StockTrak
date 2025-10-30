"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Filter, TrendingUp, Building2, Clock, DollarSign, FileText, X } from "lucide-react";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  FilterChip,
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalFooter,
  ModalTrigger,
  Skeleton
} from "@acme/ui";

import { useIPOs, useExchanges, useSectors, useAllocationTracker, useHistoricalPerformance } from "../../../lib/hooks/use-ipos";
import { IPOCalendar } from "../../../components/ipo/ipo-calendar";
import { IPOTimeline } from "../../../components/ipo/ipo-timeline";
import { IPODetailModal } from "../../../components/ipo/ipo-detail-modal";
import { IPOCard } from "../../../components/ipo/ipo-card";

type ViewMode = "calendar" | "timeline" | "grid";

const EXCHANGES = ["NASDAQ", "NYSE", "LSE", "HKEX"];
const SECTORS = [
  "Technology", 
  "Healthcare", 
  "Financial Services", 
  "Consumer Goods", 
  "Energy", 
  "Industrial",
  "Real Estate",
  "Utilities"
];

export default function IposPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selectedIPO, setSelectedIPO] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    exchanges: [] as string[],
    sectors: [] as string[],
    status: [] as string[],
  });

  const { data: ipos, isLoading, error } = useIPOs({
    exchange: filters.exchanges.length > 0 ? filters.exchanges : undefined,
    sector: filters.sectors.length > 0 ? filters.sectors : undefined,
    status: filters.status.length > 0 ? filters.status : undefined,
  });

  const { data: exchanges } = useExchanges();
  const { data: sectors } = useSectors();
  const { data: allocationTracker } = useAllocationTracker();
  const { data: historicalPerformance } = useHistoricalPerformance();

  const toggleFilter = (type: keyof typeof filters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [type]: prev[type].includes(value)
        ? prev[type].filter(item => item !== value)
        : [...prev[type], value]
    }));
  };

  const clearFilters = () => {
    setFilters({
      exchanges: [],
      sectors: [],
      status: [],
    });
  };

  const activeFilterCount = Object.values(filters).reduce((sum, arr) => sum + arr.length, 0);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-foreground mb-2">Error loading IPOs</h3>
          <p className="text-muted-foreground">Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">IPO Runway</h1>
            <p className="text-lg text-muted-foreground">
              Track allocation windows, bookbuilding velocity, and cross-market momentum before the opening print.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "grid" ? "primary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              Grid
            </Button>
            <Button
              variant={viewMode === "timeline" ? "primary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("timeline")}
            >
              Timeline
            </Button>
            <Button
              variant={viewMode === "calendar" ? "primary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("calendar")}
            >
              Calendar
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Filters:</span>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {EXCHANGES.map((exchange) => (
              <FilterChip
                key={exchange}
                active={filters.exchanges.includes(exchange)}
                onClick={() => toggleFilter('exchanges', exchange)}
              >
                {exchange}
              </FilterChip>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {SECTORS.map((sector) => (
              <FilterChip
                key={sector}
                active={filters.sectors.includes(sector)}
                onClick={() => toggleFilter('sectors', sector)}
              >
                {sector}
              </FilterChip>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {["upcoming", "priced", "listed"].map((status) => (
              <FilterChip
                key={status}
                active={filters.status.includes(status)}
                onClick={() => toggleFilter('status', status)}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </FilterChip>
            ))}
          </div>

          {activeFilterCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="gap-2"
            >
              <X className="h-3 w-3" />
              Clear ({activeFilterCount})
            </Button>
          )}
        </div>
      </section>

      {/* Main Content */}
      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} translucent>
              <CardHeader>
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-4 w-32" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-20 w-full" />
                <div className="grid grid-cols-2 gap-3">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <>
          {viewMode === "grid" && (
            <div className="grid gap-6 lg:grid-cols-3">
              {ipos?.map((ipo, index) => (
                <motion.div
                  key={ipo.symbol}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <IPOCard
                    ipo={ipo}
                    onViewDetails={() => setSelectedIPO(ipo.symbol)}
                  />
                </motion.div>
              ))}
            </div>
          )}

          {viewMode === "timeline" && (
            <IPOTimeline 
              ipos={ipos || []}
              onSelectIPO={setSelectedIPO}
            />
          )}

          {viewMode === "calendar" && (
            <IPOCalendar 
              ipos={ipos || []}
              onSelectIPO={setSelectedIPO}
            />
          )}
        </>
      )}

      {/* Analytics Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Allocation Tracker */}
        <Card translucent>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Allocation Tracker
            </CardTitle>
            <CardDescription>
              Monitor bookbuilding status across syndicate partners in real-time.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {allocationTracker?.map((tracker, index) => (
              <motion.div
                key={tracker.desk}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xl"
              >
                <div>
                  <p className="font-medium text-foreground">{tracker.desk}</p>
                  <p className="text-xs text-muted-foreground">{tracker.status}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-24 rounded-full bg-white/20">
                    <div 
                      className="h-2 rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${tracker.commitments}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-primary min-w-[3rem] text-right">
                    {tracker.commitments}%
                  </span>
                </div>
              </motion.div>
            )) || (
              Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-16 w-full" />
              ))
            )}
          </CardContent>
        </Card>

        {/* Historical Performance */}
        <Card translucent>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Historical Performance
            </CardTitle>
            <CardDescription>
              Premium lookback of major offerings and their performance arcs.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-48 w-full rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl flex items-center justify-center">
              <div className="text-center">
                <TrendingUp className="h-12 w-12 text-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Performance chart</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Blend first day return, volume velocity, and six-week post listing drift
                </p>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="ghost" size="sm">
              Open Alpha Model
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* IPO Detail Modal */}
      {selectedIPO && (
        <IPODetailModal
          symbol={selectedIPO}
          isOpen={!!selectedIPO}
          onClose={() => setSelectedIPO(null)}
        />
      )}
    </div>
  );
}
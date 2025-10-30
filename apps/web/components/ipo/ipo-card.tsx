"use client";

import { motion } from "framer-motion";
import { Calendar, DollarSign, Building2, TrendingUp, ArrowRight } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Button
} from "@acme/ui";

import type { IPOListingDTO } from "@acme/api-client";

interface IPOCardProps {
  ipo: IPOListingDTO;
  onViewDetails: () => void;
}

export function IPOCard({ ipo, onViewDetails }: IPOCardProps) {
  const getStatusColor = (status?: string) => {
    switch (status) {
      case "upcoming": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "priced": return "bg-green-500/20 text-green-400 border-green-500/30";
      case "listed": return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      default: return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const getDemandColor = (oversubscribed?: string) => {
    const multiplier = parseFloat(oversubscribed?.replace('x', '') || '0');
    if (multiplier >= 5) return "text-green-400";
    if (multiplier >= 3) return "text-blue-400";
    if (multiplier >= 1) return "text-yellow-400";
    return "text-gray-400";
  };

  return (
    <Card translucent className="group relative overflow-hidden">
      {/* Glow effect */}
      <span className="absolute inset-x-6 top-0 h-[120px] rounded-t-2xl bg-gradient-to-br from-primary/20 via-primary/25 to-sky-500/10 blur-3xl" />
      
      <CardHeader className="relative">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-2xl text-foreground">{ipo.symbol}</CardTitle>
              {ipo.status && (
                <span className={`rounded-full px-2 py-1 text-xs font-medium border ${getStatusColor(ipo.status)}`}>
                  {ipo.status}
                </span>
              )}
            </div>
            <CardDescription className="text-base">{ipo.company}</CardDescription>
            {ipo.exchange && (
              <p className="text-xs text-muted-foreground mt-1">{ipo.exchange}</p>
            )}
          </div>
          {ipo.oversubscribed && (
            <span className={`text-sm font-semibold ${getDemandColor(ipo.oversubscribed)}`}>
              {ipo.oversubscribed} demand
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4 text-sm">
        <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Listing date</p>
          </div>
          <p className="text-lg font-semibold text-foreground">{ipo.listingDate}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">Price range</p>
            </div>
            <p className="text-base font-semibold text-foreground">
              ${ipo.priceRange[0]} - ${ipo.priceRange[1]}
            </p>
          </div>
          
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">Underwriter</p>
            </div>
            <p className="text-base font-semibold text-foreground truncate">{ipo.leadUnderwriter}</p>
          </div>
        </div>

        {ipo.spotlight && (
          <p className="text-muted-foreground text-sm leading-relaxed">{ipo.spotlight}</p>
        )}

        {ipo.estimatedMarketCap && (
          <div className="flex items-center gap-2 text-sm">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Est. Market Cap:</span>
            <span className="font-semibold text-foreground">
              ${(ipo.estimatedMarketCap / 1000000).toFixed(0)}M
            </span>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between">
        <Button variant="ghost" size="sm" className="gap-2">
          Allocate capital
        </Button>
        <Button 
          variant="accent" 
          size="sm" 
          onClick={onViewDetails}
          className="gap-2 group-hover:shadow-[0_22px_72px_-18px_rgba(129,140,248,0.55)] transition-all duration-300"
        >
          View details
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </CardFooter>
    </Card>
  );
}
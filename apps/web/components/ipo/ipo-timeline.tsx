"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Calendar, Building2, TrendingUp } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@acme/ui";
import type { IPOListingDTO } from "@acme/api-client";

interface IPOTimelineProps {
  ipos: IPOListingDTO[];
  onSelectIPO: (symbol: string) => void;
}

export function IPOTimeline({ ipos, onSelectIPO }: IPOTimelineProps) {
  const timelineData = useMemo(() => {
    const grouped = ipos.reduce((acc, ipo) => {
      const date = new Date(ipo.listingDate);
      const monthYear = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      
      if (!acc[monthYear]) {
        acc[monthYear] = [];
      }
      acc[monthYear].push(ipo);
      return acc;
    }, {} as Record<string, IPOListingDTO[]>);

    return Object.entries(grouped)
      .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
      .map(([month, ipos]) => ({ month, ipos }));
  }, [ipos]);

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "upcoming": return "border-blue-500/30 bg-blue-500/10";
      case "priced": return "border-green-500/30 bg-green-500/10";
      case "listed": return "border-purple-500/30 bg-purple-500/10";
      default: return "border-gray-500/30 bg-gray-500/10";
    }
  };

  return (
    <div className="space-y-8">
      {timelineData.map((group, groupIndex) => (
        <motion.div
          key={group.month}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: groupIndex * 0.1 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="h-5 w-5 text-primary" />
            <h3 className="text-xl font-semibold text-foreground">{group.month}</h3>
            <span className="text-sm text-muted-foreground">
              ({group.ipos.length} offering{group.ipos.length !== 1 ? 's' : ''})
            </span>
          </div>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/50 via-primary/30 to-transparent" />

            <div className="space-y-6">
              {group.ipos.map((ipo, ipoIndex) => (
                <motion.div
                  key={ipo.symbol}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: groupIndex * 0.1 + ipoIndex * 0.05 }}
                  className="relative flex items-start gap-6"
                >
                  {/* Timeline dot */}
                  <div className={`relative z-10 w-12 h-12 rounded-full border-2 ${getStatusColor(ipo.status)} flex items-center justify-center backdrop-blur-sm`}>
                    <Building2 className="h-5 w-5 text-foreground" />
                  </div>

                  {/* IPO Card */}
                  <Card 
                    translucent 
                    className="flex-1 cursor-pointer hover:shadow-[0_30px_60px_-30px_rgba(129,140,248,0.35)] transition-all duration-300"
                    onClick={() => onSelectIPO(ipo.symbol)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-xl">{ipo.symbol}</CardTitle>
                          <CardDescription className="text-base">{ipo.company}</CardDescription>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-foreground">
                            ${ipo.priceRange[0]} - ${ipo.priceRange[1]}
                          </p>
                          {ipo.oversubscribed && (
                            <p className="text-xs text-primary">{ipo.oversubscribed} demand</p>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-4">
                          <span className="text-muted-foreground">
                            {new Date(ipo.listingDate).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </span>
                          <span className="text-muted-foreground">{ipo.exchange}</span>
                          <span className="text-muted-foreground">{ipo.leadUnderwriter}</span>
                        </div>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      </div>
                      {ipo.spotlight && (
                        <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                          {ipo.spotlight}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      ))}

      {timelineData.length === 0 && (
        <Card translucent>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No IPOs found</h3>
              <p className="text-muted-foreground">
                Try adjusting your filters to see more results.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
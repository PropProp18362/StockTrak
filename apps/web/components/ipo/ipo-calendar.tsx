"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";

import { Button, Card, CardContent, CardHeader, CardTitle } from "@acme/ui";
import type { IPOListingDTO } from "@acme/api-client";

interface IPOCalendarProps {
  ipos: IPOListingDTO[];
  onSelectIPO: (symbol: string) => void;
}

export function IPOCalendar({ ipos, onSelectIPO }: IPOCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const calendarData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Get first day of month and number of days
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    // Group IPOs by date
    const iposByDate = ipos.reduce((acc, ipo) => {
      const date = new Date(ipo.listingDate);
      const dateKey = date.toISOString().split('T')[0];
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(ipo);
      return acc;
    }, {} as Record<string, IPOListingDTO[]>);

    // Create calendar grid
    const calendar = [];
    let currentWeek = [];

    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      currentWeek.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateKey = date.toISOString().split('T')[0];
      currentWeek.push({
        date,
        day,
        ipos: iposByDate[dateKey] || []
      });

      if (currentWeek.length === 7) {
        calendar.push(currentWeek);
        currentWeek = [];
      }
    }

    // Add remaining days to last week
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      calendar.push(currentWeek);
    }

    return calendar;
  }, [currentDate, ipos]);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const navigateMonth = (direction: number) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "upcoming": return "bg-blue-500/20 border-blue-500/30";
      case "priced": return "bg-green-500/20 border-green-500/30";
      case "listed": return "bg-purple-500/20 border-purple-500/30";
      default: return "bg-gray-500/20 border-gray-500/30";
    }
  };

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <Card translucent>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-3">
              <CalendarIcon className="h-6 w-6 text-primary" />
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigateMonth(-1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigateMonth(1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Calendar Grid */}
      <Card translucent>
        <CardContent className="p-6">
          {/* Week day headers */}
          <div className="grid grid-cols-7 gap-4 mb-4">
            {weekDays.map(day => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar weeks */}
          <div className="space-y-2">
            {calendarData.map((week, weekIndex) => (
              <div key={weekIndex} className="grid grid-cols-7 gap-4">
                {week.map((day, dayIndex) => (
                  <div
                    key={dayIndex}
                    className="aspect-square"
                  >
                    {day ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2, delay: weekIndex * 0.05 + dayIndex * 0.01 }}
                        className={`h-full p-2 rounded-lg border transition-all duration-200 ${
                          day.ipos.length > 0
                            ? "border-primary/30 bg-primary/5 hover:bg-primary/10 cursor-pointer"
                            : "border-white/10 bg-white/5"
                        }`}
                        onClick={() => day.ipos.length === 1 && onSelectIPO(day.ipos[0].symbol)}
                      >
                        <div className="text-sm font-medium text-foreground mb-1">
                          {day.day}
                        </div>
                        
                        {day.ipos.length > 0 && (
                          <div className="space-y-1">
                            {day.ipos.slice(0, 2).map((ipo, index) => (
                              <div
                                key={ipo.symbol}
                                className={`text-xs p-1 rounded border truncate ${getStatusColor(ipo.status)}`}
                              >
                                {ipo.symbol}
                              </div>
                            ))}
                            {day.ipos.length > 2 && (
                              <div className="text-xs text-muted-foreground text-center">
                                +{day.ipos.length - 2} more
                              </div>
                            )}
                          </div>
                        )}
                      </motion.div>
                    ) : (
                      <div className="h-full" />
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* IPOs for Selected Month */}
      <Card translucent>
        <CardHeader>
          <CardTitle>IPOs This Month</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {ipos
              .filter(ipo => {
                const ipoDate = new Date(ipo.listingDate);
                return ipoDate.getMonth() === currentDate.getMonth() && 
                       ipoDate.getFullYear() === currentDate.getFullYear();
              })
              .map((ipo, index) => (
                <motion.div
                  key={ipo.symbol}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="flex items-center justify-between p-4 rounded-lg border border-white/10 bg-white/5 backdrop-blur-sm cursor-pointer hover:bg-white/10 transition-all duration-200"
                  onClick={() => onSelectIPO(ipo.symbol)}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="text-lg font-bold text-foreground">
                        {new Date(ipo.listingDate).getDate()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(ipo.listingDate).toLocaleDateString('en-US', { month: 'short' })}
                      </div>
                    </div>
                    <div>
                      <div className="font-semibold text-foreground">{ipo.symbol}</div>
                      <div className="text-sm text-muted-foreground">{ipo.company}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-foreground">
                      ${ipo.priceRange[0]} - ${ipo.priceRange[1]}
                    </div>
                    {ipo.oversubscribed && (
                      <div className="text-xs text-primary">{ipo.oversubscribed} demand</div>
                    )}
                  </div>
                </motion.div>
              ))}
            
            {ipos.filter(ipo => {
              const ipoDate = new Date(ipo.listingDate);
              return ipoDate.getMonth() === currentDate.getMonth() && 
                     ipoDate.getFullYear() === currentDate.getFullYear();
            }).length === 0 && (
              <div className="text-center py-8">
                <CalendarIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No IPOs scheduled for this month</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
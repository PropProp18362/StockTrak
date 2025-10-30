"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Target,
  Shield,
  Activity
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@acme/ui";

interface RiskReturnChartProps {
  analytics: {
    risk: number;
    return: number;
    sharpeRatio: number;
    volatility: number;
    maxDrawdown: number;
  };
}

export function RiskReturnChart({ analytics }: RiskReturnChartProps) {
  const chartData = useMemo(() => {
    const data = [
      { label: "Risk", value: analytics.risk, icon: Shield, color: "text-red-400" },
      { label: "Return", value: analytics.return, icon: TrendingUp, color: "text-green-400" },
      { label: "Sharpe", value: analytics.sharpeRatio, icon: BarChart3, color: "text-blue-400" },
      { label: "Volatility", value: analytics.volatility, icon: Activity, color: "text-yellow-400" },
      { label: "Max DD", value: analytics.maxDrawdown, icon: TrendingDown, color: "text-orange-400" },
    ];

    // Normalize values for visual representation
    const maxValue = Math.max(...data.map(d => Math.abs(d.value)));
    return data.map(item => ({
      ...item,
      normalizedValue: Math.abs(item.value) / maxValue,
      displayValue: item.label === "Sharpe" ? item.value.toFixed(2) : `${(item.value * 100).toFixed(1)}%`
    }));
  }, [analytics]);

  return (
    <Card translucent>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          Risk/Return Analytics
        </CardTitle>
        <CardDescription>
          Portfolio performance metrics and risk indicators
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Main Chart Area */}
        <div className="h-64 relative rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl font-bold text-foreground mb-2">
                {analytics.sharpeRatio > 0 ? "+" : ""}{analytics.sharpeRatio.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">Sharpe Ratio</div>
              <div className={`text-xs mt-1 ${analytics.sharpeRatio > 0 ? "text-green-400" : "text-red-400"}`}>
                {analytics.sharpeRatio > 1 ? "Excellent" : analytics.sharpeRatio > 0 ? "Good" : "Poor"}
              </div>
            </div>
          </div>
          
          {/* Decorative grid lines */}
          <div className="absolute inset-0 opacity-20">
            <div className="h-full w-full grid grid-cols-4 grid-rows-4">
              {Array.from({ length: 16 }).map((_, i) => (
                <div key={i} className="border border-white/5" />
              ))}
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {chartData.map((metric, index) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl"
            >
              <div className="flex items-center gap-2 mb-3">
                <metric.icon className={`h-4 w-4 ${metric.color}`} />
                <span className="text-xs text-muted-foreground">{metric.label}</span>
              </div>
              
              <div className="space-y-2">
                <div className="text-lg font-semibold text-foreground">
                  {metric.displayValue}
                </div>
                
                {/* Visual bar */}
                <div className="h-2 w-full rounded-full bg-white/20">
                  <motion.div
                    className={`h-2 rounded-full bg-gradient-to-r ${
                      metric.label === "Risk" || metric.label === "Max DD" ? "from-red-400 to-red-600" :
                      metric.label === "Return" ? "from-green-400 to-green-600" :
                      metric.label === "Sharpe" ? "from-blue-400 to-blue-600" :
                      "from-yellow-400 to-yellow-600"
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.normalizedValue * 100}%` }}
                    transition={{ duration: 0.8, delay: 0.2 + index * 0.1 }}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Summary */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
          <div className="flex items-start gap-3">
            <Target className="h-5 w-5 text-primary mt-0.5" />
            <div className="flex-1">
              <h4 className="font-medium text-foreground mb-1">Performance Summary</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {analytics.sharpeRatio > 1 
                  ? "Excellent risk-adjusted returns with strong performance metrics across all indicators."
                  : analytics.sharpeRatio > 0
                  ? "Positive risk-adjusted returns with room for optimization in volatility management."
                  : "Negative risk-adjusted returns suggest portfolio rebalancing may be beneficial."}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
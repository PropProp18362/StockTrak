"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Minus,
  TrendingUp,
  TrendingDown,
  Target,
  Activity
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Button
} from "@acme/ui";

import type { AIRecommendationDTO } from "@acme/api-client";

interface ComparisonTableProps {
  recommendations: AIRecommendationDTO[];
}

export function ComparisonTable({ recommendations }: ComparisonTableProps) {
  const comparisonData = useMemo(() => {
    return recommendations.map(rec => ({
      ...rec,
      riskScore: rec.riskLevel === "low" ? 1 : rec.riskLevel === "medium" ? 2 : 3,
      confidenceScore: rec.confidence,
      typeScore: rec.type === "buy" ? 1 : rec.type === "hold" ? 0 : -1,
      overallScore: rec.confidence * (rec.type === "buy" ? 1 : rec.type === "hold" ? 0 : -1)
    })).sort((a, b) => b.overallScore - a.overallScore);
  }, [recommendations]);

  const getTrendIcon = (value: number) => {
    if (value > 0) return <ArrowUpRight className="h-4 w-4 text-green-400" />;
    if (value < 0) return <ArrowDownRight className="h-4 w-4 text-red-400" />;
    return <Minus className="h-4 w-4 text-yellow-400" />;
  };

  const getTrendColor = (value: number) => {
    if (value > 0) return "text-green-400";
    if (value < 0) return "text-red-400";
    return "text-yellow-400";
  };

  const getRecommendationColor = (type: string) => {
    switch (type) {
      case "buy": return "text-green-400 bg-green-500/20 border-green-500/30";
      case "sell": return "text-red-400 bg-red-500/20 border-red-500/30";
      default: return "text-yellow-400 bg-yellow-500/20 border-yellow-500/30";
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case "low": return "text-green-400";
      case "medium": return "text-yellow-400";
      default: return "text-red-400";
    }
  };

  if (!recommendations.length) {
    return null;
  }

  return (
    <Card translucent>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          Recommendation Comparison
        </CardTitle>
        <CardDescription>
          Side-by-side analysis of AI investment recommendations
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Comparison Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Symbol</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Action</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Target</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Confidence</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Risk</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Timeframe</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Score</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {comparisonData.map((rec, index) => (
                <motion.tr
                  key={rec.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="font-semibold text-foreground">{rec.symbol}</div>
                  </td>
                  
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getRecommendationColor(rec.type)}`}>
                      {rec.type === "buy" && <TrendingUp className="h-3 w-3" />}
                      {rec.type === "sell" && <TrendingDown className="h-3 w-3" />}
                      {rec.type === "hold" && <Minus className="h-3 w-3" />}
                      {rec.type.toUpperCase()}
                    </span>
                  </td>
                  
                  <td className="py-3 px-4">
                    <div className="font-medium text-foreground">
                      {rec.targetPrice ? `$${rec.targetPrice}` : "N/A"}
                    </div>
                  </td>
                  
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 rounded-full bg-white/20">
                        <div 
                          className="h-2 rounded-full bg-primary transition-all duration-500"
                          style={{ width: `${rec.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {Math.round(rec.confidence * 100)}%
                      </span>
                    </div>
                  </td>
                  
                  <td className="py-3 px-4">
                    <span className={`text-sm font-medium ${getRiskColor(rec.riskLevel)}`}>
                      {rec.riskLevel.toUpperCase()}
                    </span>
                  </td>
                  
                  <td className="py-3 px-4">
                    <span className="text-sm text-muted-foreground capitalize">
                      {rec.timeframe}
                    </span>
                  </td>
                  
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {getTrendIcon(rec.overallScore)}
                      <span className={`text-sm font-medium ${getTrendColor(rec.overallScore)}`}>
                        {Math.abs(rec.overallScore).toFixed(2)}
                      </span>
                    </div>
                  </td>
                  
                  <td className="py-3 px-4">
                    <Button variant="ghost" size="sm">
                      Analyze
                    </Button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-green-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {recommendations.filter(r => r.type === "buy").length}
                </p>
                <p className="text-sm text-muted-foreground">Buy Signals</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <Activity className="h-5 w-5 text-blue-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {Math.round(recommendations.reduce((sum, r) => sum + r.confidence, 0) / recommendations.length * 100)}%
                </p>
                <p className="text-sm text-muted-foreground">Avg Confidence</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <Target className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {recommendations.filter(r => r.riskLevel === "low").length}
                </p>
                <p className="text-sm text-muted-foreground">Low Risk</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
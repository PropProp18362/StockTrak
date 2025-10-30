"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Target, 
  Clock,
  AlertTriangle,
  ChevronRight
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Carousel,
  Button
} from "@acme/ui";

import type { AIRecommendationDTO } from "@acme/api-client";

interface RecommendationCarouselProps {
  recommendations: AIRecommendationDTO[];
}

export function RecommendationCarousel({ recommendations }: RecommendationCarouselProps) {
  const carouselItems = useMemo(() => {
    return recommendations.map((rec) => (
      <Card key={rec.id} translucent className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {rec.type === "buy" && <TrendingUp className="h-5 w-5 text-green-400" />}
              {rec.type === "sell" && <TrendingDown className="h-5 w-5 text-red-400" />}
              {rec.type === "hold" && <Minus className="h-5 w-5 text-yellow-400" />}
              <span className={`text-lg font-bold capitalize ${
                rec.type === "buy" ? "text-green-400" :
                rec.type === "sell" ? "text-red-400" : "text-yellow-400"
              }`}>
                {rec.type.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{rec.symbol}</span>
            </div>
          </div>
          <CardTitle className="text-xl">{rec.symbol} Recommendation</CardTitle>
          <CardDescription>
            {rec.timeframe} term • {rec.riskLevel} risk
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-xl">
              <div className="flex items-center gap-2 mb-1">
                <Target className="h-4 w-4 text-primary" />
                <p className="text-xs text-muted-foreground">Confidence</p>
              </div>
              <p className="text-lg font-semibold text-foreground">
                {Math.round(rec.confidence * 100)}%
              </p>
            </div>
            
            {rec.targetPrice && (
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-xl">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <p className="text-xs text-muted-foreground">Target</p>
                </div>
                <p className="text-lg font-semibold text-foreground">
                  ${rec.targetPrice}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">Risk Level</p>
            </div>
            <div className="flex items-center gap-2">
              <div className={`h-2 w-24 rounded-full bg-white/20`}>
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${
                    rec.riskLevel === "low" ? "bg-green-400 w-1/3" :
                    rec.riskLevel === "medium" ? "bg-yellow-400 w-2/3" : "bg-red-400 w-full"
                  }`}
                />
              </div>
              <span className="text-sm font-medium capitalize text-muted-foreground">
                {rec.riskLevel}
              </span>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {rec.reasoning}
          </p>
        </CardContent>

        <CardFooter className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {new Date(rec.publishedAt).toLocaleDateString()}
          </div>
          <Button variant="accent" size="sm" className="gap-2">
            View Analysis
            <ChevronRight className="h-3 w-3" />
          </Button>
        </CardFooter>
      </Card>
    ));
  }, [recommendations]);

  if (!recommendations.length) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-foreground">AI Recommendations</h2>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-sm text-muted-foreground">Live signals</span>
        </div>
      </div>

      <Carousel 
        className="w-full h-96"
        autoPlay={true}
        interval={8000}
        showDots={true}
        showArrows={true}
      >
        {carouselItems}
      </Carousel>
    </div>
  );
}
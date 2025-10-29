"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Lightbulb, Share2 } from "lucide-react";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@acme/ui";

import { useAnalytics } from "../providers/analytics-provider";

type Insight = {
  id: string;
  category: string;
  title: string;
  summary: string;
  publishedAt: string;
};

const BASE_INSIGHTS: Insight[] = [
  {
    id: "insight-1",
    category: "Macro",
    title: "Liquidity supercycle accelerating into quantum corridors",
    summary:
      "Cross-venue routing shows liquidity corridors accelerating 18% week over week while volatility decks remain muted. Macro hedge overlays recommend increasing quantum communication exposure over the next 72 hours.",
    publishedAt: "12 minutes ago"
  },
  {
    id: "insight-2",
    category: "Equities",
    title: "AI-edge compute capturing asymmetric alpha",
    summary:
      "High-frequency models indicate edge compute names leading factor neutral baskets by 430 bps as data center demand continues to reprice. Watch for follow through on Aurora Edge Systems and Nebula Robotics.",
    publishedAt: "28 minutes ago"
  },
  {
    id: "insight-3",
    category: "IPOs",
    title: "Oversubscription velocity signals resilient appetite",
    summary:
      "Upcoming Lynx Quantum Networks offering continues to trend with 3.4x book coverage. Secondary prints imply a 16% first-day premium given cross asset correlations.",
    publishedAt: "45 minutes ago"
  }
];

export function InsightsFeed() {
  const analytics = useAnalytics();

  const insights = useMemo(() => BASE_INSIGHTS, []);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {insights.map((insight, index) => (
        <motion.div
          key={insight.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: index * 0.05, ease: "easeOut" }}
        >
          <Card translucent className="flex h-full flex-col justify-between">
            <CardHeader className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] uppercase tracking-[0.32em] text-primary">
                <Lightbulb className="h-3.5 w-3.5" />
                {insight.category}
              </span>
              <CardTitle className="text-xl text-foreground">{insight.title}</CardTitle>
              <CardDescription>{insight.summary}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-end">
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{insight.publishedAt}</p>
            </CardContent>
            <CardFooter className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => analytics.track({ name: "insight_saved", properties: { id: insight.id } })}
              >
                Save insight
              </Button>
              <Button
                variant="accent"
                size="sm"
                className="gap-2"
                onClick={() => analytics.track({ name: "insight_shared", properties: { id: insight.id } })}
              >
                <Share2 className="h-3.5 w-3.5" />
                Share
              </Button>
            </CardFooter>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

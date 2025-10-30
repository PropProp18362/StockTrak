"use client";

import { motion } from "framer-motion";
import { 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  CheckCircle,
  AlertTriangle,
  Clock
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@acme/ui";

interface NarrativeSummaryProps {
  narrative: {
    title: string;
    summary: string;
    keyPoints: string[];
    sentiment: "positive" | "negative" | "neutral";
    confidence: number;
  };
}

export function NarrativeSummary({ narrative }: NarrativeSummaryProps) {
  const getSentimentIcon = () => {
    switch (narrative.sentiment) {
      case "positive": return <TrendingUp className="h-5 w-5 text-green-400" />;
      case "negative": return <TrendingDown className="h-5 w-5 text-red-400" />;
      default: return <Minus className="h-5 w-5 text-yellow-400" />;
    }
  };

  const getSentimentColor = () => {
    switch (narrative.sentiment) {
      case "positive": return "text-green-400 border-green-400/30 bg-green-500/10";
      case "negative": return "text-red-400 border-red-400/30 bg-red-500/10";
      default: return "text-yellow-400 border-yellow-400/30 bg-yellow-500/10";
    }
  };

  const getConfidenceColor = () => {
    if (narrative.confidence >= 0.8) return "text-green-400";
    if (narrative.confidence >= 0.6) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <Card translucent className="relative overflow-hidden">
      {/* Gradient overlay */}
      <span className="absolute inset-x-6 top-0 h-[100px] rounded-t-2xl bg-gradient-to-br from-primary/20 via-primary/25 to-sky-500/10 blur-3xl" />
      
      <CardHeader className="relative">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <FileText className="h-6 w-6 text-primary" />
              <CardTitle className="text-2xl">{narrative.title}</CardTitle>
            </div>
            <CardDescription className="text-base leading-relaxed">
              {narrative.summary}
            </CardDescription>
          </div>
          
          <div className="flex flex-col items-end gap-3">
            {/* Sentiment Badge */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${getSentimentColor()}`}>
              {getSentimentIcon()}
              <span className="text-sm font-medium capitalize">
                {narrative.sentiment}
              </span>
            </div>
            
            {/* Confidence Score */}
            <div className="flex items-center gap-2">
              <CheckCircle className={`h-4 w-4 ${getConfidenceColor()}`} />
              <span className={`text-sm font-medium ${getConfidenceColor()}`}>
                {Math.round(narrative.confidence * 100)}% confidence
              </span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative space-y-4">
        {/* Key Points */}
        <div>
          <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-primary" />
            Key Insights
          </h4>
          <div className="space-y-3">
            {narrative.keyPoints.map((point, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="flex items-start gap-3"
              >
                <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {point}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Metadata */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>Updated {new Date().toLocaleDateString()}</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-xs text-muted-foreground">
              AI-generated analysis
            </div>
            <div className={`px-2 py-1 rounded text-xs font-medium ${
              narrative.sentiment === "positive" ? "bg-green-500/20 text-green-400" :
              narrative.sentiment === "negative" ? "bg-red-500/20 text-red-400" :
              "bg-yellow-500/20 text-yellow-400"
            }`}>
              {narrative.sentiment === "positive" ? "Bullish" :
               narrative.sentiment === "negative" ? "Bearish" : "Neutral"} outlook
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
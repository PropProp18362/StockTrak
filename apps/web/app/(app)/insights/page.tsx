"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  Brain, 
  TrendingUp, 
  AlertTriangle, 
  Lightbulb, 
  Settings,
  RefreshCw,
  BarChart3,
  Target,
  Shield,
  Activity
} from "lucide-react";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Carousel,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  FilterChip,
  Skeleton
} from "@acme/ui";

import { 
  useAIInsights, 
  useAIRecommendations, 
  useRiskReturnAnalytics,
  useNarrativeSummary,
  useUserPreferences,
  useUpdatePreferences,
  useAIWebSocket
} from "../../../lib/hooks/use-ai-insights";
import { useUserPreferencesStore } from "../../../lib/stores/user-preferences-store";
import { InsightsFeed } from "../../../components/insights-feed";
import { RecommendationCarousel } from "../../../components/ai/recommendation-carousel";
import { RiskReturnChart } from "../../../components/ai/risk-return-chart";
import { NarrativeSummary } from "../../../components/ai/narrative-summary";
import { ComparisonTable } from "../../../components/ai/comparison-table";
import { UserPreferencesPanel } from "../../../components/ai/user-preferences-panel";

const CATEGORIES = ["all", "recommendation", "risk", "opportunity", "alert"];
const RISK_LEVELS = ["all", "low", "medium", "high"];
const TIMEFRAMES = ["all", "short", "medium", "long"];

export default function InsightsPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedRiskLevel, setSelectedRiskLevel] = useState("all");
  const [selectedTimeframe, setSelectedTimeframe] = useState("all");
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  // WebSocket for real-time updates
  useAIWebSocket();

  // Data fetching
  const { data: insights, isLoading: insightsLoading, error: insightsError } = useAIInsights(
    selectedCategory === "all" ? undefined : selectedCategory
  );
  
  const { data: recommendations, isLoading: recommendationsLoading } = useAIRecommendations(
    selectedRiskLevel === "all" ? undefined : selectedRiskLevel,
    selectedTimeframe === "all" ? undefined : selectedTimeframe
  );
  
  const { data: analytics } = useRiskReturnAnalytics();
  const { data: narrative } = useNarrativeSummary();
  const { data: serverPreferences } = useUserPreferences();
  const updatePreferences = useUpdatePreferences();
  
  // Local preferences store
  const { preferences: localPreferences, setPreferences } = useUserPreferencesStore();

  // Sync server preferences with local store
  React.useEffect(() => {
    if (serverPreferences && !localPreferences) {
      setPreferences(serverPreferences);
    }
  }, [serverPreferences, localPreferences, setPreferences]);

  const handlePreferenceUpdate = async (updates: any) => {
    try {
      const updated = await updatePreferences(updates);
      setPreferences(updated);
    } catch (error) {
      console.error("Failed to update preferences:", error);
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "positive": return <TrendingUp className="h-4 w-4 text-green-400" />;
      case "negative": return <AlertTriangle className="h-4 w-4 text-red-400" />;
      default: return <Activity className="h-4 w-4 text-blue-400" />;
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive": return "text-green-400 border-green-400/30";
      case "negative": return "text-red-400 border-red-400/30";
      default: return "text-blue-400 border-blue-400/30";
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">AI Insights Engine</h1>
            <p className="text-lg text-muted-foreground">
              Narrative intelligence, cross-asset models, and premium storytelling tuned for decisive action.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.reload()}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPreferencesOpen(true)}
              className="gap-2"
            >
              <Settings className="h-4 w-4" />
              Preferences
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Insights:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <FilterChip
                key={category}
                active={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </FilterChip>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-4">
            <Target className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Risk:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {RISK_LEVELS.map((risk) => (
              <FilterChip
                key={risk}
                active={selectedRiskLevel === risk}
                onClick={() => setSelectedRiskLevel(risk)}
              >
                {risk.charAt(0).toUpperCase() + risk.slice(1)}
              </FilterChip>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-4">
            <Shield className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Timeframe:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {TIMEFRAMES.map((timeframe) => (
              <FilterChip
                key={timeframe}
                active={selectedTimeframe === timeframe}
                onClick={() => setSelectedTimeframe(timeframe)}
              >
                {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)}
              </FilterChip>
            ))}
          </div>
        </div>
      </section>

      {/* Narrative Summary */}
      {narrative && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <NarrativeSummary narrative={narrative} />
        </motion.div>
      )}

      {/* Recommendation Carousel */}
      {recommendations && recommendations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <RecommendationCarousel recommendations={recommendations} />
        </motion.div>
      )}

      {/* Risk/Return Analytics */}
      {analytics && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <RiskReturnChart analytics={analytics} />
        </motion.div>
      )}

      {/* Main Insights Feed */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-foreground">Latest Insights</h2>
          {insights && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Live updates</span>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            </div>
          )}
        </div>
        
        {insightsLoading ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Card key={index} translucent>
                <CardHeader>
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-8 w-full" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-16 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : insightsError ? (
          <Card translucent>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center">
                <AlertTriangle className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">Unable to load insights</h3>
                <p className="text-muted-foreground">Please try again later.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <InsightsFeed />
        )}
      </section>

      {/* Comparison Table */}
      {recommendations && recommendations.length > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <ComparisonTable recommendations={recommendations} />
        </motion.div>
      )}

      {/* Quick Stats */}
      <div className="grid gap-6 lg:grid-cols-4">
        <Card translucent>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/20">
                <Lightbulb className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{insights?.length || 0}</p>
                <p className="text-sm text-muted-foreground">Total Insights</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card translucent>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/20">
                <TrendingUp className="h-5 w-5 text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {recommendations?.filter(r => r.type === "buy").length || 0}
                </p>
                <p className="text-sm text-muted-foreground">Buy Signals</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card translucent>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-500/20">
                <AlertTriangle className="h-5 w-5 text-yellow-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {insights?.filter(i => i.category === "risk").length || 0}
                </p>
                <p className="text-sm text-muted-foreground">Risk Alerts</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card translucent>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/20">
                <BarChart3 className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {analytics ? Math.round(analytics.sharpeRatio * 100) / 100 : 0}
                </p>
                <p className="text-sm text-muted-foreground">Sharpe Ratio</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User Preferences Drawer */}
      <Drawer open={preferencesOpen} onOpenChange={setPreferencesOpen}>
        <DrawerContent className="max-w-2xl">
          <DrawerHeader>
            <DrawerTitle>AI Preferences</DrawerTitle>
            <DrawerDescription>
              Customize your AI insights experience based on your investment goals and risk tolerance.
            </DrawerDescription>
          </DrawerHeader>
          
          <UserPreferencesPanel
            preferences={localPreferences || serverPreferences}
            onUpdate={handlePreferenceUpdate}
          />
          
          <DrawerFooter>
            <Button variant="outline" onClick={() => setPreferencesOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setPreferencesOpen(false)}>
              Save Preferences
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
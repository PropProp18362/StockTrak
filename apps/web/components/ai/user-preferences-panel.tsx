"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Target, 
  Shield, 
  Bell, 
  TrendingUp,
  CheckCircle,
  Plus,
  X
} from "lucide-react";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FilterChip
} from "@acme/ui";

import type { UserPreferencesDTO } from "@acme/api-client";

interface UserPreferencesPanelProps {
  preferences: UserPreferencesDTO | null;
  onUpdate: (updates: Partial<UserPreferencesDTO>) => void;
}

const INVESTMENT_GOALS = [
  "Growth", "Income", "Capital Preservation", "Tax Efficiency", 
  "ESG Investing", "Dividend Growth", "Value Investing", "Momentum"
];

const SECTORS = [
  "Technology", "Healthcare", "Financial Services", "Consumer Goods",
  "Energy", "Industrial", "Real Estate", "Utilities", "Materials",
  "Communication Services", "Consumer Discretionary"
];

export function UserPreferencesPanel({ preferences, onUpdate }: UserPreferencesPanelProps) {
  const [newGoal, setNewGoal] = useState("");
  const [localPreferences, setLocalPreferences] = useState(preferences || {
    investmentGoals: [],
    riskTolerance: "moderate",
    preferredSectors: [],
    notificationSettings: {
      insights: true,
      ipos: true,
      recommendations: true,
      alerts: true,
    },
  });

  const updateLocalPreferences = (updates: Partial<UserPreferencesDTO>) => {
    const updated = { ...localPreferences, ...updates };
    setLocalPreferences(updated);
    onUpdate(updated);
  };

  const addInvestmentGoal = () => {
    if (newGoal.trim() && !localPreferences.investmentGoals.includes(newGoal.trim())) {
      updateLocalPreferences({
        investmentGoals: [...localPreferences.investmentGoals, newGoal.trim()]
      });
      setNewGoal("");
    }
  };

  const removeInvestmentGoal = (goal: string) => {
    updateLocalPreferences({
      investmentGoals: localPreferences.investmentGoals.filter(g => g !== goal)
    });
  };

  const toggleSector = (sector: string) => {
    const updated = localPreferences.preferredSectors.includes(sector)
      ? localPreferences.preferredSectors.filter(s => s !== sector)
      : [...localPreferences.preferredSectors, sector];
    
    updateLocalPreferences({ preferredSectors: updated });
  };

  const updateNotificationSetting = (key: keyof UserPreferencesDTO["notificationSettings"], value: boolean) => {
    updateLocalPreferences({
      notificationSettings: {
        ...localPreferences.notificationSettings,
        [key]: value
      }
    });
  };

  return (
    <div className="space-y-6 p-6">
      {/* Risk Tolerance */}
      <Card translucent>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Risk Tolerance
          </CardTitle>
          <CardDescription>
            Set your comfort level with investment risk
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {["conservative", "moderate", "aggressive"].map((level) => (
              <FilterChip
                key={level}
                active={localPreferences.riskTolerance === level}
                onClick={() => updateLocalPreferences({ riskTolerance: level as any })}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </FilterChip>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Investment Goals */}
      <Card translucent>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Investment Goals
          </CardTitle>
          <CardDescription>
            Define what matters most for your investment strategy
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Current Goals */}
          <div className="flex flex-wrap gap-2">
            {localPreferences.investmentGoals.map((goal) => (
              <div
                key={goal}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/20 text-primary border border-primary/30"
              >
                <span className="text-sm font-medium">{goal}</span>
                <button
                  onClick={() => removeInvestmentGoal(goal)}
                  className="text-primary/70 hover:text-primary transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Add New Goal */}
          <div className="flex gap-2">
            <input
              type="text"
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addInvestmentGoal()}
              placeholder="Add investment goal..."
              className="flex-1 px-3 py-2 rounded-lg border border-white/20 bg-white/5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <Button
              onClick={addInvestmentGoal}
              disabled={!newGoal.trim()}
              size="sm"
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>

          {/* Quick Add */}
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Quick add common goals:</p>
            <div className="flex flex-wrap gap-2">
              {INVESTMENT_GOALS.filter(goal => !localPreferences.investmentGoals.includes(goal)).map((goal) => (
                <button
                  key={goal}
                  onClick={() => updateLocalPreferences({
                    investmentGoals: [...localPreferences.investmentGoals, goal]
                  })}
                  className="px-2 py-1 text-xs rounded-full border border-white/20 bg-white/5 hover:bg-white/10 transition-colors"
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preferred Sectors */}
      <Card translucent>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Preferred Sectors
          </CardTitle>
          <CardDescription>
            Focus AI insights on sectors you're interested in
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SECTORS.map((sector) => (
              <FilterChip
                key={sector}
                active={localPreferences.preferredSectors.includes(sector)}
                onClick={() => toggleSector(sector)}
                size="sm"
              >
                {sector}
              </FilterChip>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card translucent>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Notifications
          </CardTitle>
          <CardDescription>
            Control which AI insights trigger notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { key: "insights", label: "AI Insights", description: "New narrative summaries and analysis" },
            { key: "ipos", label: "IPO Updates", description: "New IPO announcements and allocation updates" },
            { key: "recommendations", label: "Recommendations", description: "Buy/sell recommendations and analysis" },
            { key: "alerts", label: "Risk Alerts", description: "Urgent risk warnings and market alerts" },
          ].map(({ key, label, description }) => (
            <div key={key} className="flex items-center justify-between p-3 rounded-lg border border-white/10 bg-white/5">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <CheckCircle className={`h-4 w-4 ${
                    localPreferences.notificationSettings[key as keyof typeof localPreferences.notificationSettings]
                      ? "text-green-400"
                      : "text-gray-400"
                  }`} />
                  <span className="font-medium text-foreground">{label}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{description}</p>
              </div>
              <button
                onClick={() => updateNotificationSetting(
                  key as keyof UserPreferencesDTO["notificationSettings"],
                  !localPreferences.notificationSettings[key as keyof typeof localPreferences.notificationSettings]
                )}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  localPreferences.notificationSettings[key as keyof typeof localPreferences.notificationSettings]
                    ? "bg-primary"
                    : "bg-gray-600"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    localPreferences.notificationSettings[key as keyof typeof localPreferences.notificationSettings]
                      ? "translate-x-6"
                      : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AIInsightDTO, AIRecommendationDTO, UserPreferencesDTO } from "@acme/api-client";

import InsightsPage from "../app/(app)/insights/page";

// Mock the hooks
jest.mock("../lib/hooks/use-ai-insights", () => ({
  useAIInsights: jest.fn(),
  useAIRecommendations: jest.fn(),
  useRiskReturnAnalytics: jest.fn(),
  useNarrativeSummary: jest.fn(),
  useUserPreferences: jest.fn(),
  useUpdatePreferences: jest.fn(),
  useAIWebSocket: jest.fn(),
}));

jest.mock("../lib/stores/user-preferences-store", () => ({
  useUserPreferencesStore: jest.fn(() => ({
    preferences: null,
    setPreferences: jest.fn(),
  })),
}));

jest.mock("../components/ai/recommendation-carousel", () => ({
  RecommendationCarousel: ({ recommendations }: any) => (
    <div data-testid="recommendation-carousel">
      {recommendations.map((r: any) => (
        <div key={r.id} data-testid={`recommendation-${r.symbol}`}>
          {r.type} - {r.symbol}
        </div>
      ))}
    </div>
  ),
}));

jest.mock("../components/ai/risk-return-chart", () => ({
  RiskReturnChart: ({ analytics }: any) => (
    <div data-testid="risk-return-chart">
      Sharpe: {analytics.sharpeRatio}
    </div>
  ),
}));

jest.mock("../components/ai/narrative-summary", () => ({
  NarrativeSummary: ({ narrative }: any) => (
    <div data-testid="narrative-summary">
      <h3>{narrative.title}</h3>
      <p>{narrative.sentiment}</p>
    </div>
  ),
}));

jest.mock("../components/ai/comparison-table", () => ({
  ComparisonTable: ({ recommendations }: any) => (
    <div data-testid="comparison-table">
      {recommendations.length} recommendations
    </div>
  ),
}));

jest.mock("../components/ai/user-preferences-panel", () => ({
  UserPreferencesPanel: ({ onUpdate }: any) => (
    <div data-testid="user-preferences-panel">
      <button onClick={() => onUpdate({ riskTolerance: "aggressive" })}>
        Update Risk Tolerance
      </button>
    </div>
  ),
}));

jest.mock("../components/insights-feed", () => ({
  InsightsFeed: () => <div data-testid="insights-feed">Insights Feed</div>,
}));

const mockInsights: AIInsightDTO[] = [
  {
    id: "1",
    category: "recommendation",
    title: "Tech Sector Bullish",
    summary: "Technology stocks showing strong momentum",
    sentiment: "positive",
    confidence: 0.85,
    actionable: true,
    publishedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "2",
    category: "risk",
    title: "Market Volatility Alert",
    summary: "Increased volatility detected in energy sector",
    sentiment: "negative",
    confidence: 0.72,
    actionable: true,
    publishedAt: "2024-01-01T01:00:00Z",
  },
];

const mockRecommendations: AIRecommendationDTO[] = [
  {
    id: "1",
    type: "buy",
    symbol: "AAPL",
    targetPrice: 200,
    confidence: 0.88,
    reasoning: "Strong fundamentals and growth prospects",
    riskLevel: "medium",
    timeframe: "medium",
    publishedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "2",
    type: "sell",
    symbol: "TSLA",
    confidence: 0.75,
    reasoning: "Overvalued based on metrics",
    riskLevel: "high",
    timeframe: "short",
    publishedAt: "2024-01-01T01:00:00Z",
  },
];

const mockAnalytics = {
  risk: 0.15,
  return: 0.12,
  sharpeRatio: 0.8,
  volatility: 0.2,
  maxDrawdown: 0.08,
};

const mockNarrative = {
  title: "Market Outlook",
  summary: "Markets showing mixed signals with tech leading",
  keyPoints: ["Tech sector strong", "Energy under pressure", "Financials stable"],
  sentiment: "neutral" as const,
  confidence: 0.78,
};

const mockPreferences: UserPreferencesDTO = {
  id: "1",
  investmentGoals: ["Growth", "Income"],
  riskTolerance: "moderate",
  preferredSectors: ["Technology", "Healthcare"],
  notificationSettings: {
    insights: true,
    ipos: true,
    recommendations: true,
    alerts: false,
  },
};

const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

describe("AI Insights Interactions", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = createTestQueryClient();
    
    // Reset all mocks
    jest.clearAllMocks();
    
    // Setup default mock returns
    const { 
      useAIInsights, 
      useAIRecommendations, 
      useRiskReturnAnalytics,
      useNarrativeSummary,
      useUserPreferences,
      useUpdatePreferences,
      useAIWebSocket
    } = require("../lib/hooks/use-ai-insights");
    
    useAIInsights.mockReturnValue({
      data: mockInsights,
      isLoading: false,
      error: null,
    });
    
    useAIRecommendations.mockReturnValue({
      data: mockRecommendations,
      isLoading: false,
    });
    
    useRiskReturnAnalytics.mockReturnValue({
      data: mockAnalytics,
      isLoading: false,
    });
    
    useNarrativeSummary.mockReturnValue({
      data: mockNarrative,
      isLoading: false,
    });
    
    useUserPreferences.mockReturnValue({
      data: mockPreferences,
      isLoading: false,
    });
    
    useUpdatePreferences.mockReturnValue(jest.fn().mockResolvedValue(mockPreferences));
    useAIWebSocket.mockReturnValue({});
  });

  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>
    );
  };

  it("displays all AI insights components", async () => {
    renderWithProviders(<InsightsPage />);
    
    // Check main components are rendered
    await waitFor(() => {
      expect(screen.getByTestId("narrative-summary")).toBeInTheDocument();
      expect(screen.getByTestId("recommendation-carousel")).toBeInTheDocument();
      expect(screen.getByTestId("risk-return-chart")).toBeInTheDocument();
      expect(screen.getByTestId("insights-feed")).toBeInTheDocument();
      expect(screen.getByTestId("comparison-table")).toBeInTheDocument();
    });
  });

  it("filters insights by category", async () => {
    const { useAIInsights } = require("../lib/hooks/use-ai-insights");
    
    renderWithProviders(<InsightsPage />);
    
    // Click on "Recommendation" filter
    fireEvent.click(screen.getByText("Recommendation"));
    
    // Verify hook was called with category filter
    await waitFor(() => {
      expect(useAIInsights).toHaveBeenCalledWith("recommendation");
    });
  });

  it("filters recommendations by risk level", async () => {
    const { useAIRecommendations } = require("../lib/hooks/use-ai-insights");
    
    renderWithProviders(<InsightsPage />);
    
    // Click on "Low" risk filter
    fireEvent.click(screen.getByText("Low"));
    
    // Verify hook was called with risk filter
    await waitFor(() => {
      expect(useAIRecommendations).toHaveBeenCalledWith("low", undefined);
    });
  });

  it("filters recommendations by timeframe", async () => {
    const { useAIRecommendations } = require("../lib/hooks/use-ai-insights");
    
    renderWithProviders(<InsightsPage />);
    
    // Click on "Short" timeframe filter
    fireEvent.click(screen.getByText("Short"));
    
    // Verify hook was called with timeframe filter
    await waitFor(() => {
      expect(useAIRecommendations).toHaveBeenCalledWith(undefined, "short");
    });
  });

  it("opens preferences drawer", async () => {
    renderWithProviders(<InsightsPage />);
    
    // Click preferences button
    fireEvent.click(screen.getByText("Preferences"));
    
    // Preferences panel should be visible
    await waitFor(() => {
      expect(screen.getByTestId("user-preferences-panel")).toBeInTheDocument();
    });
  });

  it("updates user preferences", async () => {
    const mockUpdate = jest.fn().mockResolvedValue(mockPreferences);
    const { useUpdatePreferences } = require("../lib/hooks/use-ai-insights");
    useUpdatePreferences.mockReturnValue(mockUpdate);
    
    renderWithProviders(<InsightsPage />);
    
    // Open preferences
    fireEvent.click(screen.getByText("Preferences"));
    
    await waitFor(() => {
      expect(screen.getByTestId("user-preferences-panel")).toBeInTheDocument();
    });
    
    // Update preference
    fireEvent.click(screen.getByText("Update Risk Tolerance"));
    
    // Verify update function was called
    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith({
        riskTolerance: "aggressive",
      });
    });
  });

  it("displays correct statistics", async () => {
    renderWithProviders(<InsightsPage />);
    
    // Check stats are displayed correctly
    await waitFor(() => {
      expect(screen.getByText("2")).toBeInTheDocument(); // Total insights
      expect(screen.getByText("1")).toBeInTheDocument(); // Buy signals
      expect(screen.getByText("1")).toBeInTheDocument(); // Risk alerts
      expect(screen.getByText("0.8")).toBeInTheDocument(); // Sharpe ratio
    });
  });

  it("shows loading state", async () => {
    const { useAIInsights } = require("../lib/hooks/use-ai-insights");
    useAIInsights.mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
    });
    
    renderWithProviders(<InsightsPage />);
    
    // Should show loading skeletons
    await waitFor(() => {
      expect(screen.getAllByRole("generic", { hidden: true }).some(
        el => el.className.includes("skeleton")
      )).toBe(true);
    });
  });

  it("shows error state", async () => {
    const { useAIInsights } = require("../lib/hooks/use-ai-insights");
    useAIInsights.mockReturnValue({
      data: null,
      isLoading: false,
      error: new Error("Failed to load"),
    });
    
    renderWithProviders(<InsightsPage />);
    
    // Should show error message
    await waitFor(() => {
      expect(screen.getByText("Unable to load insights")).toBeInTheDocument();
      expect(screen.getByText("Please try again later.")).toBeInTheDocument();
    });
  });

  it("refreshes data", async () => {
    const reloadSpy = jest.spyOn(window.location, "reload").mockImplementation();
    
    renderWithProviders(<InsightsPage />);
    
    // Click refresh button
    fireEvent.click(screen.getByText("Refresh"));
    
    // Should trigger page reload
    expect(reloadSpy).toHaveBeenCalled();
    
    reloadSpy.mockRestore();
  });
});
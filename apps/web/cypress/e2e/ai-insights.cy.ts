describe("AI Insights Interactions", () => {
  beforeEach(() => {
    // Mock AI insights data
    const mockInsights = [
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

    const mockRecommendations = [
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
      sentiment: "neutral",
      confidence: 0.78,
    };

    cy.mockAIInsights(mockInsights);
    cy.mockAIRecommendations(mockRecommendations);
    cy.intercept("GET", "/ai/analytics/risk-return*", { body: mockAnalytics }).as("getAnalytics");
    cy.intercept("GET", "/ai/narratives/summary*", { body: mockNarrative }).as("getNarrative");
    
    cy.visit("/insights");
    cy.wait(["@getInsights", "@getRecommendations", "@getAnalytics", "@getNarrative"]);
  });

  it("displays AI insights page with correct layout", () => {
    cy.get("h1").should("contain", "AI Insights Engine");
    cy.get('[data-cy="insights-feed"]').should("be.visible");
    cy.get('[data-cy="recommendation-carousel"]').should("be.visible");
    cy.get('[data-cy="risk-return-chart"]').should("be.visible");
    cy.get('[data-cy="narrative-summary"]').should("be.visible");
  });

  it("filters insights by category", () => {
    // Click on "Recommendation" filter
    cy.get('[data-cy="filter-chip"]').contains("Recommendation").click();
    cy.wait("@getInsights");

    // Should filter insights
    cy.get('[data-cy="insight-card"]').should("have.length", 1);
    cy.get('[data-cy="insight-card"]').should("contain", "Tech Sector Bullish");
  });

  it("filters recommendations by risk level", () => {
    // Click on "Low" risk filter
    cy.get('[data-cy="risk-filter"]').contains("Low").click();
    cy.wait("@getRecommendations");

    // Should filter recommendations
    cy.get('[data-cy="recommendation-card"]').should("have.length", 0); // No low risk in mock data
  });

  it("filters recommendations by timeframe", () => {
    // Click on "Short" timeframe filter
    cy.get('[data-cy="timeframe-filter"]').contains("Short").click();
    cy.wait("@getRecommendations");

    // Should filter to show only short-term recommendations
    cy.get('[data-cy="recommendation-card"]').should("have.length", 1);
    cy.get('[data-cy="recommendation-card"]').should("contain", "TSLA");
  });

  it("opens user preferences drawer", () => {
    // Click preferences button
    cy.get('[data-cy="preferences-button"]').click();

    // Preferences drawer should open
    cy.get('[data-cy="preferences-drawer"]').should("be.visible");
    cy.get('[data-cy="preferences-panel"]').should("be.visible");
  });

  it("updates user preferences", () => {
    // Open preferences
    cy.get('[data-cy="preferences-button"]').click();
    cy.get('[data-cy="preferences-panel"]').should("be.visible");

    // Update risk tolerance
    cy.get('[data-cy="risk-tolerance"]').contains("Aggressive").click();

    // Save preferences
    cy.get('[data-cy="save-preferences"]').click();

    // Drawer should close and preferences should be saved
    cy.get('[data-cy="preferences-drawer"]').should("not.exist");
    
    // Should show success notification
    cy.get('[data-cy="success-toast"]').should("be.visible");
  });

  it("displays correct statistics", () => {
    // Check stats are displayed correctly
    cy.get('[data-cy="stat-total-insights"]').should("contain", "2");
    cy.get('[data-cy="stat-buy-signals"]').should("contain", "1");
    cy.get('[data-cy="stat-risk-alerts"]').should("contain", "1");
    cy.get('[data-cy="stat-sharpe-ratio"]').should("contain", "0.8");
  });

  it("navigates through recommendation carousel", () => {
    // Check carousel navigation
    cy.get('[data-cy="carousel-next"]').should("be.visible");
    cy.get('[data-cy="carousel-previous"]').should("be.visible");
    cy.get('[data-cy="carousel-dots"]').should("be.visible");

    // Navigate to next slide
    cy.get('[data-cy="carousel-next"]').click();
    
    // Should show different recommendation
    cy.get('[data-cy="recommendation-card"]').should("contain", "TSLA");
  });

  it("shows live update indicator", () => {
    // Should show live indicator
    cy.get('[data-cy="live-indicator"]').should("be.visible");
    cy.get('[data-cy="live-pulse"]').should("have.class", "animate-pulse");
  });

  it("refreshes data manually", () => {
    // Mock new data
    cy.intercept("GET", "/ai/insights*", { 
      statusCode: 200, 
      body: [
        {
          id: "3",
          category: "opportunity",
          title: "New Opportunity",
          summary: "Fresh insight",
          sentiment: "positive",
          confidence: 0.9,
          actionable: true,
          publishedAt: "2024-01-01T02:00:00Z",
        },
      ]
    }).as("refreshInsights");

    // Click refresh button
    cy.get('[data-cy="refresh-button"]').click();
    cy.wait("@refreshInsights");

    // Should show refreshed data
    cy.get('[data-cy="insight-card"]').should("contain", "New Opportunity");
  });

  it("displays glass morphism effects", () => {
    cy.get('[data-cy="insight-card"]').first().shouldBeGlassMorphism();
    cy.get('[data-cy="recommendation-carousel"]').shouldBeGlassMorphism();
    cy.get('[data-cy="risk-return-chart"]').shouldBeGlassMorphism();
  });

  it("shows animated transitions", () => {
    cy.get('[data-cy="insight-card"]').first().shouldBeAnimated();
    cy.get('[data-cy="recommendation-carousel"]').shouldBeAnimated();
  });

  it("handles WebSocket updates", () => {
    // Mock WebSocket
    cy.window().then((win) => {
      const mockWS = {
        addEventListener: cy.stub(),
        send: cy.stub(),
        close: cy.stub(),
        readyState: 1,
      };
      cy.stub(win, "WebSocket").returns(mockWS);
    });

    // Should establish WebSocket connection
    cy.visit("/insights");
    cy.window().should((win) => {
      expect(win.WebSocket).to.have.been.called;
    });
  });

  it("is responsive on mobile", () => {
    cy.checkResponsive('[data-cy="insights-feed"]', true);
    
    // On mobile, should stack components vertically
    cy.get('[data-cy="insights-feed"]').should("have.css", "width").and("match", /100%/);
  });

  it("tracks user interactions", () => {
    // Mock analytics tracking
    cy.window().then((win) => {
      cy.spy(win, "gtag").as("gaEvent");
    });

    // Filter insights
    cy.get('[data-cy="filter-chip"]').contains("Risk").click();

    // Should track filter usage
    cy.get("@gaEvent").should("have.been.calledWith", "event", "insight_filtered", {
      event_category: "engagement",
      event_label: "risk",
    });
  });

  it("handles error states gracefully", () => {
    // Mock error response
    cy.intercept("GET", "/ai/insights*", { 
      statusCode: 500, 
      body: { error: "AI Service Error" } 
    }).as("errorInsights");

    cy.visit("/insights");
    cy.wait("@errorInsights");

    // Should show error message
    cy.get('[data-cy="error-message"]').should("be.visible");
    cy.get('[data-cy="error-message"]').should("contain", "Unable to load insights");
  });

  it("saves insights for later", () => {
    // Mock save endpoint
    cy.intercept("POST", "/ai/insights/*/save", { 
      statusCode: 200, 
      body: { success: true } 
    }).as("saveInsight");

    // Click save on first insight
    cy.get('[data-cy="insight-card"]').first().within(() => {
      cy.get('[data-cy="save-insight"]').click();
    });

    cy.wait("@saveInsight");

    // Should show success feedback
    cy.get('[data-cy="save-success"]').should("be.visible");
  });

  it("shares insights", () => {
    // Mock share endpoint
    cy.intercept("POST", "/ai/insights/*/share", { 
      statusCode: 200, 
      body: { success: true, shareUrl: "https://example.com/share/123" } 
    }).as("shareInsight");

    // Click share on first insight
    cy.get('[data-cy="insight-card"]').first().within(() => {
      cy.get('[data-cy="share-insight"]').click();
    });

    cy.wait("@shareInsight");

    // Should show share dialog or copy link
    cy.get('[data-cy="share-dialog"]').should("be.visible");
  });
});
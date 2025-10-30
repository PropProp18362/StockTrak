describe("IPO Filtering and Interactions", () => {
  beforeEach(() => {
    // Mock IPO data
    const mockIPOs = [
      {
        symbol: "TECH",
        company: "Tech Corp",
        listingDate: "2024-12-01",
        priceRange: [20, 25],
        leadUnderwriter: "Goldman Sachs",
        exchange: "NASDAQ",
        sector: "Technology",
        status: "upcoming",
        oversubscribed: "3.5x",
        spotlight: "Leading AI technology company",
      },
      {
        symbol: "HEALTH",
        company: "Health Inc",
        listingDate: "2024-12-15",
        priceRange: [15, 18],
        leadUnderwriter: "JPMorgan",
        exchange: "NYSE",
        sector: "Healthcare",
        status: "upcoming",
        oversubscribed: "2.1x",
        spotlight: "Innovative medical devices",
      },
    ];

    cy.mockIPOData(mockIPOs);
    cy.visit("/ipos");
    cy.wait("@getIPOs");
  });

  it("displays IPO page with correct title and layout", () => {
    cy.get("h1").should("contain", "IPO Runway");
    cy.get('[data-cy="view-grid"]').should("be.visible");
    cy.get('[data-cy="filter-chip"]').should("have.length.greaterThan", 0);
  });

  it("shows IPOs in grid view by default", () => {
    cy.get('[data-cy="ipo-grid"]').should("be.visible");
    cy.get('[data-cy="ipo-card"]').should("have.length", 2);
    cy.get('[data-cy="ipo-card"]').first().should("contain", "TECH");
    cy.get('[data-cy="ipo-card"]').last().should("contain", "HEALTH");
  });

  it("applies exchange filters correctly", () => {
    // Click NASDAQ filter
    cy.get('[data-cy="filter-chip"]').contains("NASDAQ").click();
    cy.wait("@getIPOs");

    // Should filter to show only NASDAQ IPOs
    cy.get('[data-cy="ipo-card"]').should("have.length", 1);
    cy.get('[data-cy="ipo-card"]').should("contain", "TECH");
    cy.get('[data-cy="ipo-card"]').should("not.contain", "HEALTH");

    // Clear filter
    cy.get('[data-cy="clear-filters"]').click();
    cy.wait("@getIPOs");

    // Should show all IPOs again
    cy.get('[data-cy="ipo-card"]').should("have.length", 2);
  });

  it("applies sector filters correctly", () => {
    // Click Technology filter
    cy.get('[data-cy="filter-chip"]').contains("Technology").click();
    cy.wait("@getIPOs");

    // Should filter to show only Technology IPOs
    cy.get('[data-cy="ipo-card"]').should("have.length", 1);
    cy.get('[data-cy="ipo-card"]').should("contain", "TECH");
    cy.get('[data-cy="ipo-card"]').should("not.contain", "HEALTH");
  });

  it("applies multiple filters simultaneously", () => {
    // Apply exchange and sector filters
    cy.get('[data-cy="filter-chip"]').contains("NASDAQ").click();
    cy.get('[data-cy="filter-chip"]').contains("Technology").click();
    cy.wait("@getIPOs");

    // Should show only matching IPOs
    cy.get('[data-cy="ipo-card"]').should("have.length", 1);
    cy.get('[data-cy="ipo-card"]').should("contain", "TECH");
  });

  it("switches between view modes", () => {
    // Switch to timeline view
    cy.get('[data-cy="view-timeline"]').click();
    cy.get('[data-cy="ipo-timeline"]').should("be.visible");
    cy.get('[data-cy="ipo-grid"]').should("not.exist");

    // Switch to calendar view
    cy.get('[data-cy="view-calendar"]').click();
    cy.get('[data-cy="ipo-calendar"]').should("be.visible");
    cy.get('[data-cy="ipo-timeline"]').should("not.exist");

    // Switch back to grid view
    cy.get('[data-cy="view-grid"]').click();
    cy.get('[data-cy="ipo-grid"]').should("be.visible");
    cy.get('[data-cy="ipo-calendar"]').should("not.exist");
  });

  it("opens IPO detail modal", () => {
    // Click on an IPO card
    cy.get('[data-cy="ipo-card"]').first().within(() => {
      cy.get('[data-cy="view-details"]').click();
    });

    // Modal should open
    cy.get('[data-cy="ipo-detail-modal"]').should("be.visible");
    cy.get('[data-cy="ipo-detail-modal"]').should("contain", "TECH");
    cy.get('[data-cy="ipo-detail-modal"]').should("contain", "Tech Corp");
  });

  it("closes IPO detail modal", () => {
    // Open modal
    cy.get('[data-cy="ipo-card"]').first().within(() => {
      cy.get('[data-cy="view-details"]').click();
    });

    // Close modal
    cy.get('[data-cy="close-modal"]').click();

    // Modal should close
    cy.get('[data-cy="ipo-detail-modal"]').should("not.exist");
  });

  it("displays glass morphism effects", () => {
    cy.get('[data-cy="ipo-card"]').first().shouldBeGlassMorphism();
    cy.get('[data-cy="allocation-tracker"]').shouldBeGlassMorphism();
  });

  it("shows loading state", () => {
    // Mock slow response
    cy.intercept("GET", "/api/ipos*", { 
      statusCode: 200, 
      body: [], 
      delay: 1000 
    }).as("slowIPOs");

    cy.visit("/ipos");
    cy.get('[data-cy="loading-skeleton"]').should("be.visible");
    cy.wait("@slowIPOs");
    cy.get('[data-cy="loading-skeleton"]').should("not.exist");
  });

  it("handles error state gracefully", () => {
    // Mock error response
    cy.intercept("GET", "/api/ipos*", { 
      statusCode: 500, 
      body: { error: "Server Error" } 
    }).as("errorIPOs");

    cy.visit("/ipos");
    cy.wait("@errorIPOs");

    // Should show error message
    cy.get('[data-cy="error-message"]').should("be.visible");
    cy.get('[data-cy="error-message"]').should("contain", "Error loading IPOs");
  });

  it("is responsive on mobile", () => {
    cy.checkResponsive('[data-cy="ipo-grid"]', true);
    
    // On mobile, should show single column
    cy.get('[data-cy="ipo-card"]').first().should("have.css", "width").and("match", /100%/);
  });

  it("tracks analytics events", () => {
    // Mock analytics tracking
    cy.window().then((win) => {
      cy.spy(win, "gtag").as("gaEvent");
    });

    // Click on IPO details
    cy.get('[data-cy="ipo-card"]').first().within(() => {
      cy.get('[data-cy="view-details"]').click();
    });

    // Should track analytics event
    cy.get("@gaEvent").should("have.been.calledWith", "event", "ipo_detail_viewed", {
      event_category: "engagement",
      event_label: "TECH",
    });
  });
});
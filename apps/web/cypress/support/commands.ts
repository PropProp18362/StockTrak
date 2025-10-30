// Custom commands for Cypress testing

// Custom command for API mocking
Cypress.Commands.add("mockIPOData", (data: any) => {
  cy.intercept("GET", "/api/ipos*", {
    statusCode: 200,
    body: data,
  }).as("getIPOs");
});

Cypress.Commands.add("mockAIInsights", (data: any) => {
  cy.intercept("GET", "/ai/insights*", {
    statusCode: 200,
    body: data,
  }).as("getInsights");
});

Cypress.Commands.add("mockAIRecommendations", (data: any) => {
  cy.intercept("GET", "/ai/recommendations*", {
    statusCode: 200,
    body: data,
  }).as("getRecommendations");
});

// Custom command for checking glass morphism effect
Cypress.Commands.add("shouldBeGlassMorphism", (selector: string) => {
  cy.get(selector).should("have.css", "backdrop-filter").and("match", /blur/);
  cy.get(selector).should("have.css", "background").and("match", /rgba/);
});

// Custom command for checking animation
Cypress.Commands.add("shouldBeAnimated", (selector: string) => {
  cy.get(selector).should("have.css", "transition").and("match", /all/);
});

// Custom command for checking responsive design
Cypress.Commands.add("checkResponsive", (selector: string, mobileExpected: boolean) => {
  if (mobileExpected) {
    cy.viewport(375, 667); // Mobile
  } else {
    cy.viewport(1280, 720); // Desktop
  }
  
  cy.get(selector).should("be.visible");
});

declare global {
  namespace Cypress {
    interface Chainable {
      mockIPOData(data: any): Chainable<void>;
      mockAIInsights(data: any): Chainable<void>;
      mockAIRecommendations(data: any): Chainable<void>;
      shouldBeGlassMorphism(selector: string): Chainable<void>;
      shouldBeAnimated(selector: string): Chainable<void>;
      checkResponsive(selector: string, mobileExpected: boolean): Chainable<void>;
    }
  }
}
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { IPOListingDTO } from "@acme/api-client";

import IposPage from "../app/(app)/ipos/page";

// Mock the hooks
jest.mock("../lib/hooks/use-ipos", () => ({
  useIPOs: jest.fn(),
  useExchanges: jest.fn(),
  useSectors: jest.fn(),
  useAllocationTracker: jest.fn(),
  useHistoricalPerformance: jest.fn(),
}));

jest.mock("../components/ipo/ipo-calendar", () => ({
  IPOCalendar: ({ onSelectIPO }: any) => (
    <div data-testid="ipo-calendar">
      <button onClick={() => onSelectIPO("TEST")}>Select IPO</button>
    </div>
  ),
}));

jest.mock("../components/ipo/ipo-timeline", () => ({
  IPOTimeline: ({ onSelectIPO }: any) => (
    <div data-testid="ipo-timeline">
      <button onClick={() => onSelectIPO("TEST")}>Select IPO</button>
    </div>
  ),
}));

jest.mock("../components/ipo/ipo-detail-modal", () => ({
  IPODetailModal: ({ symbol, isOpen, onClose }: any) => (
    isOpen && (
      <div data-testid="ipo-detail-modal">
        <span>{symbol}</span>
        <button onClick={onClose}>Close</button>
      </div>
    )
  ),
}));

jest.mock("../components/ipo/ipo-card", () => ({
  IPOCard: ({ ipo, onViewDetails }: any) => (
    <div data-testid="ipo-card">
      <span>{ipo.symbol}</span>
      <button onClick={onViewDetails}>View Details</button>
    </div>
  ),
}));

const mockIPOs: IPOListingDTO[] = [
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
  },
];

const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

describe("IPO Filtering", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = createTestQueryClient();
    
    // Reset all mocks
    jest.clearAllMocks();
    
    // Setup default mock returns
    const { useIPOs, useExchanges, useSectors, useAllocationTracker, useHistoricalPerformance } = 
      require("../lib/hooks/use-ipos");
    
    useIPOs.mockReturnValue({
      data: mockIPOs,
      isLoading: false,
      error: null,
    });
    
    useExchanges.mockReturnValue({
      data: ["NASDAQ", "NYSE"],
      isLoading: false,
    });
    
    useSectors.mockReturnValue({
      data: ["Technology", "Healthcare"],
      isLoading: false,
    });
    
    useAllocationTracker.mockReturnValue({
      data: [],
      isLoading: false,
    });
    
    useHistoricalPerformance.mockReturnValue({
      data: [],
      isLoading: false,
    });
  });

  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>
    );
  };

  it("displays IPOs in grid view by default", async () => {
    renderWithProviders(<IposPage />);
    
    await waitFor(() => {
      expect(screen.getByText("TECH")).toBeInTheDocument();
      expect(screen.getByText("HEALTH")).toBeInTheDocument();
    });
    
    // Should be in grid view initially
    expect(screen.getByText("Grid")).toHaveAttribute("data-variant", "primary");
  });

  it("filters IPOs by exchange", async () => {
    const { useIPOs } = require("../lib/hooks/use-ipos");
    
    renderWithProviders(<IposPage />);
    
    // Find and click NASDAQ filter
    const nasdaqFilter = screen.getByText("NASDAQ");
    fireEvent.click(nasdaqFilter);
    
    // Verify useIPOs was called with exchange filter
    await waitFor(() => {
      expect(useIPOs).toHaveBeenCalledWith(
        expect.objectContaining({
          exchange: ["NASDAQ"],
        })
      );
    });
  });

  it("filters IPOs by sector", async () => {
    const { useIPOs } = require("../lib/hooks/use-ipos");
    
    renderWithProviders(<IposPage />);
    
    // Find and click Technology filter
    const techFilter = screen.getByText("Technology");
    fireEvent.click(techFilter);
    
    // Verify useIPOs was called with sector filter
    await waitFor(() => {
      expect(useIPOs).toHaveBeenCalledWith(
        expect.objectContaining({
          sector: ["Technology"],
        })
      );
    });
  });

  it("filters IPOs by status", async () => {
    const { useIPOs } = require("../lib/hooks/use-ipos");
    
    renderWithProviders(<IposPage />);
    
    // Find and click Upcoming filter
    const upcomingFilter = screen.getByText("Upcoming");
    fireEvent.click(upcomingFilter);
    
    // Verify useIPOs was called with status filter
    await waitFor(() => {
      expect(useIPOs).toHaveBeenCalledWith(
        expect.objectContaining({
          status: ["upcoming"],
        })
      );
    });
  });

  it("combines multiple filters", async () => {
    const { useIPOs } = require("../lib/hooks/use-ipos");
    
    renderWithProviders(<IposPage />);
    
    // Apply multiple filters
    fireEvent.click(screen.getByText("NASDAQ"));
    fireEvent.click(screen.getByText("Technology"));
    fireEvent.click(screen.getByText("Upcoming"));
    
    // Verify all filters are applied
    await waitFor(() => {
      expect(useIPOs).toHaveBeenCalledWith(
        expect.objectContaining({
          exchange: ["NASDAQ"],
          sector: ["Technology"],
          status: ["upcoming"],
        })
      );
    });
  });

  it("clears all filters", async () => {
    const { useIPOs } = require("../lib/hooks/use-ipos");
    
    renderWithProviders(<IposPage />);
    
    // Apply filters
    fireEvent.click(screen.getByText("NASDAQ"));
    fireEvent.click(screen.getByText("Technology"));
    
    // Clear filters
    fireEvent.click(screen.getByText("Clear (2)"));
    
    // Verify filters are cleared
    await waitFor(() => {
      expect(useIPOs).toHaveBeenCalledWith({});
    });
  });

  it("switches to timeline view", async () => {
    renderWithProviders(<IposPage />);
    
    // Click Timeline button
    fireEvent.click(screen.getByText("Timeline"));
    
    // Timeline should be visible
    await waitFor(() => {
      expect(screen.getByTestId("ipo-timeline")).toBeInTheDocument();
    });
    
    // Timeline button should be active
    expect(screen.getByText("Timeline")).toHaveAttribute("data-variant", "primary");
  });

  it("switches to calendar view", async () => {
    renderWithProviders(<IposPage />);
    
    // Click Calendar button
    fireEvent.click(screen.getByText("Calendar"));
    
    // Calendar should be visible
    await waitFor(() => {
      expect(screen.getByTestId("ipo-calendar")).toBeInTheDocument();
    });
    
    // Calendar button should be active
    expect(screen.getByText("Calendar")).toHaveAttribute("data-variant", "primary");
  });

  it("opens IPO detail modal", async () => {
    renderWithProviders(<IposPage />);
    
    // Click on an IPO card's view details button
    fireEvent.click(screen.getByText("View Details"));
    
    // Modal should open with correct symbol
    await waitFor(() => {
      expect(screen.getByTestId("ipo-detail-modal")).toBeInTheDocument();
      expect(screen.getByText("TECH")).toBeInTheDocument();
    });
  });

  it("closes IPO detail modal", async () => {
    renderWithProviders(<IposPage />);
    
    // Open modal
    fireEvent.click(screen.getByText("View Details"));
    
    await waitFor(() => {
      expect(screen.getByTestId("ipo-detail-modal")).toBeInTheDocument();
    });
    
    // Close modal
    fireEvent.click(screen.getByText("Close"));
    
    // Modal should be closed
    await waitFor(() => {
      expect(screen.queryByTestId("ipo-detail-modal")).not.toBeInTheDocument();
    });
  });
});
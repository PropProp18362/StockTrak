"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";

export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, string | number | boolean | null | undefined>;
}

export interface AnalyticsContextValue {
  track: (event: AnalyticsEvent) => void;
}

const AnalyticsContext = React.createContext<AnalyticsContextValue | null>(null);

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const contextValue = React.useMemo<AnalyticsContextValue>(() => {
    return {
      track: (event) => {
        if (process.env.NODE_ENV !== "production") {
          // eslint-disable-next-line no-console
          console.info("analytics", event);
        }
      }
    };
  }, []);

  React.useEffect(() => {
    contextValue.track({
      name: "page_view",
      properties: {
        pathname: pathname ?? "/",
        search: searchParams?.toString() ?? ""
      }
    });
  }, [contextValue, pathname, searchParams]);

  return <AnalyticsContext.Provider value={contextValue}>{children}</AnalyticsContext.Provider>;
}

export function useAnalytics() {
  const context = React.useContext(AnalyticsContext);
  if (!context) {
    throw new Error("useAnalytics must be used within an AnalyticsProvider");
  }
  return context;
}

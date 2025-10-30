import { apiClient } from "./api-client";
import type { SessionDTO } from "./types";

export const sessionKeys = {
  root: ["session"] as const,
  detail: () => [...sessionKeys.root, "detail"] as const
};

const fallbackSession: SessionDTO = {
  id: "session-demo-0001" as SessionDTO["id"],
  name: "Amelia Avery",
  email: "amelia@auroramarkets.ai",
  role: "analyst",
  avatarUrl: "https://avatars.dicebear.com/api/initials/Amelia%20Avery.svg",
  timezone: "America/New_York",
  watchlist: [
    {
      symbol: "AURX",
      name: "Aurora Innovations",
      changePercent: 2.8,
      price: 142.56,
      volume: 235_000
    },
    {
      symbol: "NTX",
      name: "Neutronix Systems",
      changePercent: -1.2,
      price: 96.14,
      volume: 128_400
    },
    {
      symbol: "QVNT",
      name: "Quavant Labs",
      changePercent: 4.3,
      price: 214.67,
      volume: 76_320
    }
  ],
  allocations: [
    { sector: "AI Infrastructure", weight: 0.32 },
    { sector: "Climate Tech", weight: 0.21 },
    { sector: "Fintech", weight: 0.18 },
    { sector: "Space Systems", weight: 0.12 },
    { sector: "Healthcare", weight: 0.17 }
  ]
};

export async function fetchSession(): Promise<SessionDTO> {
  try {
    const response = await apiClient.get<SessionDTO>("/session");
    if (response.data) {
      return response.data;
    }
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Falling back to mock session data", error);
    }
  }

  return fallbackSession;
}

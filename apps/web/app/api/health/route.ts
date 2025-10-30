import { NextResponse } from "next/server";
import type { HealthResponseDto } from "@acme/types";

export async function GET() {
  const payload: HealthResponseDto = {
    status: "ok",
    service: "web",
    timestamp: new Date().toISOString(),
    config: {
      apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001",
      aiServiceUrl: process.env.NEXT_PUBLIC_AI_URL ?? "http://localhost:8000",
      websocketOrigins: [process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:3001"]
    }
  };

  return NextResponse.json(payload);
}

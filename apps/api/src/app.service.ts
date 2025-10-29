import { Injectable } from "@nestjs/common";
import { serverConfig } from "@acme/config";
import type { HealthResponseDto } from "@acme/types";

@Injectable()
export class AppService {
  health(): HealthResponseDto {
    const config = serverConfig();

    return {
      status: "ok",
      service: "api",
      timestamp: new Date().toISOString(),
      config: {
        apiBaseUrl: config.apiBaseUrl,
        aiServiceUrl: config.aiServiceUrl,
        websocketOrigins: config.websocketOrigins
      }
    };
  }
}

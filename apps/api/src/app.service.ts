import { Injectable } from "@nestjs/common";
import { serverConfig } from "@acme/config";

@Injectable()
export class AppService {
  health() {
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

import { Controller, Get } from "@nestjs/common";
import type { HealthResponseDto } from "@acme/types";
import { AppService } from "./app.service";

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get("health")
  health(): HealthResponseDto {
    return this.appService.health();
  }
}

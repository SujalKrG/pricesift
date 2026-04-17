import { BadRequestException, Controller, DefaultValuePipe, Get, ParseIntPipe, Query } from "@nestjs/common";
import { AlertsService } from "./alerts.service";

@Controller("alerts")
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Get()
  findAll(
    @Query("userId") userId: string,
    @Query("limit", new DefaultValuePipe(100), ParseIntPipe) limit: number,
    @Query("type") type?: string,
  ) {
    if (!userId) {
      throw new BadRequestException("userId query param is required");
    }

    return this.alertsService.findAllByUser(userId, limit, type);
  }
}


import { Injectable, Logger } from "@nestjs/common";
import { Alert, Watch } from "@prisma/client";
import { PrismaService } from "../integrations/db/prisma.service";
import { TelegramService } from "./telegram.service";

type AlertType = "price_drop" | "target_reached" | "lowest_price";

interface AlertEvaluationInput {
  productId: string;
  productTitle: string;
  productUrl: string;
  oldPrice: number | null;
  newPrice: number;
  priorLowestPrice: number | null;
}

@Injectable()
export class AlertEngineService {
  private readonly logger = new Logger(AlertEngineService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly telegramService: TelegramService,
  ) {}

  async evaluatePriceAlerts(input: AlertEvaluationInput): Promise<number> {
    const watches = await this.prisma.watch.findMany({
      where: {
        productId: input.productId,
        isActive: true,
      },
      orderBy: { createdAt: "asc" },
    });

    let createdCount = 0;

    for (const watch of watches) {
      const rules = this.getRuleMatches(watch, input);

      for (const rule of rules) {
        const created = await this.createAlertWithCooldown({
          watch,
          type: rule.type,
          title: rule.title,
          message: rule.message,
          productTitle: input.productTitle,
          productUrl: input.productUrl,
          oldPrice: input.oldPrice,
          newPrice: input.newPrice,
        });

        if (created) {
          createdCount += 1;
        }
      }
    }

    return createdCount;
  }

  private getRuleMatches(watch: Watch, input: AlertEvaluationInput): Array<{ type: AlertType; title: string; message: string }> {
    const matches: Array<{ type: AlertType; title: string; message: string }> = [];

    if (watch.alertOnPriceDrop && input.oldPrice !== null && input.newPrice < input.oldPrice) {
      matches.push({
        type: "price_drop",
        title: "Price dropped",
        message: `Price dropped from ${input.oldPrice} to ${input.newPrice}`,
      });
    }

    if (watch.targetPrice !== null && input.newPrice <= watch.targetPrice) {
      matches.push({
        type: "target_reached",
        title: "Target price reached",
        message: `Price reached ${input.newPrice}, target was ${watch.targetPrice}`,
      });
    }

    const isLowestEver = input.priorLowestPrice === null || input.newPrice < input.priorLowestPrice;
    if (watch.alertOnLowestPrice && isLowestEver) {
      matches.push({
        type: "lowest_price",
        title: "New lowest price",
        message: `New lowest observed price is ${input.newPrice}`,
      });
    }

    return matches;
  }

  private formatTelegramMessage(params: {
    productTitle: string;
    productUrl: string;
    type: AlertType;
    oldPrice: number | null;
    newPrice: number;
  }): string {
    const previous = params.oldPrice === null ? "N/A" : String(params.oldPrice);

    return [
      `Product: ${params.productTitle}`,
      `Price: ${params.newPrice}`,
      `Previous: ${previous}`,
      `Alert: ${params.type}`,
      "",
      `Link: ${params.productUrl}`,
    ].join("\n");
  }

  private async createAlertWithCooldown(params: {
    watch: Watch;
    type: AlertType;
    title: string;
    message: string;
    productTitle: string;
    productUrl: string;
    oldPrice: number | null;
    newPrice: number;
  }): Promise<boolean> {
    const now = new Date();
    const cooldownFrom = new Date(now.getTime() - params.watch.cooldownHours * 60 * 60 * 1000);

    const existing = await this.prisma.alert.findFirst({
      where: {
        watchId: params.watch.id,
        type: params.type,
        createdAt: { gte: cooldownFrom },
      },
      orderBy: { createdAt: "desc" },
    });

    if (existing) {
      this.logger.log(
        JSON.stringify({
          event: "alert_skipped_cooldown",
          watchId: params.watch.id,
          productId: params.watch.productId,
          type: params.type,
          cooldownHours: params.watch.cooldownHours,
          latestAlertAt: existing.createdAt,
        }),
      );

      return false;
    }

    const created = await this.prisma.alert.create({
      data: {
        userId: params.watch.userId,
        productId: params.watch.productId,
        watchId: params.watch.id,
        type: params.type,
        title: params.title,
        message: params.message,
        oldPrice: params.oldPrice,
        newPrice: params.newPrice,
      },
    });

    this.logCreatedAlert(created, params.watch.id);
    await this.notifyTelegram(created, params.watch, params.productTitle, params.productUrl);

    return true;
  }

  private async notifyTelegram(alert: Alert, watch: Watch, productTitle: string, productUrl: string): Promise<void> {
    const connection = await this.prisma.telegramConnection.findUnique({
      where: { userId: watch.userId },
    });

    if (!connection || !connection.isActive) {
      return;
    }

    const message = this.formatTelegramMessage({
      productTitle,
      productUrl,
      type: alert.type as AlertType,
      oldPrice: alert.oldPrice,
      newPrice: alert.newPrice ?? 0,
    });

    try {
      await this.telegramService.sendMessage(connection.telegramChatId, message);
      this.logger.log(
        JSON.stringify({
          event: "telegram_sent",
          alertId: alert.id,
          userId: alert.userId,
          chatId: connection.telegramChatId,
          type: alert.type,
        }),
      );
    } catch (error: unknown) {
      const messageText = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(
        JSON.stringify({
          event: "telegram_send_failed",
          alertId: alert.id,
          userId: alert.userId,
          chatId: connection.telegramChatId,
          message: messageText,
        }),
      );
    }
  }

  private logCreatedAlert(alert: Alert, watchId: string) {
    this.logger.log(
      JSON.stringify({
        event: "alert_created",
        alertId: alert.id,
        type: alert.type,
        userId: alert.userId,
        productId: alert.productId,
        watchId,
        oldPrice: alert.oldPrice,
        newPrice: alert.newPrice,
      }),
    );
  }
}
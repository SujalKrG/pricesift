import { Injectable, Logger } from "@nestjs/common";
import { Alert, Watch } from "@prisma/client";
import { PrismaService } from "../integrations/db/prisma.service";
import { TelegramService } from "./telegram.service";

type AlertType = "price_drop" | "target_reached" | "lowest_price" | "back_in_stock";

interface AlertEvaluationInput {
  productId: string;
  productTitle: string;
  productUrl: string;
  oldPrice: number | null;
  newPrice: number | null;
  oldInStock: boolean | null;
  newInStock: boolean | null;
  oldCurrency: string | null;
  newCurrency: string | null;
  priorLowestPrice: number | null;
}

interface AlertRuleMatch {
  type: AlertType;
  title: string;
  message: string;
  oldPrice: number | null;
  newPrice: number | null;
}

export interface AlertEvaluationSummary {
  created: number;
  skippedCooldown: number;
  skippedDuplicate: number;
  skippedRuleNotMet: number;
  failed: number;
  createdTypes: AlertType[];
}

@Injectable()
export class AlertEngineService {
  private readonly logger = new Logger(AlertEngineService.name);
  private static readonly PRICE_EPSILON = 0.01;
  private static readonly DUPLICATE_WINDOW_MS = 15 * 60 * 1000;

  constructor(
    private readonly prisma: PrismaService,
    private readonly telegramService: TelegramService,
  ) {}

  async evaluateProductAlerts(input: AlertEvaluationInput): Promise<AlertEvaluationSummary> {
    const summary: AlertEvaluationSummary = {
      created: 0,
      skippedCooldown: 0,
      skippedDuplicate: 0,
      skippedRuleNotMet: 0,
      failed: 0,
      createdTypes: [],
    };

    const watches = await this.prisma.watch.findMany({
      where: {
        productId: input.productId,
        isActive: true,
      },
      orderBy: { createdAt: "asc" },
    });

    if (watches.length === 0) {
      return summary;
    }

    const hasCurrencyMismatch =
      input.oldCurrency !== null &&
      input.newCurrency !== null &&
      input.oldCurrency !== input.newCurrency;

    if (hasCurrencyMismatch) {
      this.logger.warn(
        JSON.stringify({
          event: "alert_price_comparison_skipped_currency_mismatch",
          productId: input.productId,
          oldCurrency: input.oldCurrency,
          newCurrency: input.newCurrency,
        }),
      );
    }

    for (const watch of watches) {
      const rules = this.getRuleMatches(watch, input, hasCurrencyMismatch);

      if (rules.length === 0) {
        summary.skippedRuleNotMet += 1;
        continue;
      }

      for (const rule of rules) {
        try {
          const result = await this.createAlertWithCooldown({
            watch,
            rule,
            productTitle: input.productTitle,
            productUrl: input.productUrl,
          });

          if (result === "created") {
            summary.created += 1;
            summary.createdTypes.push(rule.type);
          } else if (result === "skipped_cooldown") {
            summary.skippedCooldown += 1;
          } else if (result === "skipped_duplicate") {
            summary.skippedDuplicate += 1;
          }
        } catch (error: unknown) {
          summary.failed += 1;
          const message = error instanceof Error ? error.message : "Unknown error";
          this.logger.error(
            JSON.stringify({
              event: "alert_rule_evaluation_failed",
              productId: input.productId,
              watchId: watch.id,
              type: rule.type,
              message,
            }),
          );
        }
      }
    }

    return summary;
  }

  private getRuleMatches(watch: Watch, input: AlertEvaluationInput, hasCurrencyMismatch: boolean): AlertRuleMatch[] {
    const matches: AlertRuleMatch[] = [];

    if (
      watch.alertOnPriceDrop &&
      this.shouldCreatePriceDrop(input.oldPrice, input.newPrice, hasCurrencyMismatch)
    ) {
      matches.push({
        type: "price_drop",
        title: "Price dropped",
        message: `${input.productTitle} dropped from ${this.formatPrice(input.oldPrice, input.newCurrency)} to ${this.formatPrice(input.newPrice, input.newCurrency)}.`,
        oldPrice: input.oldPrice,
        newPrice: input.newPrice,
      });
    }

    if (
      watch.targetPrice !== null &&
      this.shouldCreateTargetReached(input.oldPrice, input.newPrice, watch.targetPrice, hasCurrencyMismatch)
    ) {
      matches.push({
        type: "target_reached",
        title: "Target price reached",
        message: `${input.productTitle} is now at ${this.formatPrice(input.newPrice, input.newCurrency)}, meeting your target of ${this.formatPrice(watch.targetPrice, input.newCurrency)}.`,
        oldPrice: input.oldPrice,
        newPrice: input.newPrice,
      });
    }

    if (
      watch.alertOnLowestPrice &&
      this.shouldCreateLowestPrice(input.newPrice, input.priorLowestPrice, hasCurrencyMismatch)
    ) {
      matches.push({
        type: "lowest_price",
        title: "New lowest price",
        message: `${input.productTitle} reached its lowest tracked price so far at ${this.formatPrice(input.newPrice, input.newCurrency)}.`,
        oldPrice: input.oldPrice,
        newPrice: input.newPrice,
      });
    }

    if (watch.alertOnBackInStock && input.oldInStock === false && input.newInStock === true) {
      matches.push({
        type: "back_in_stock",
        title: "Back in stock",
        message: `${input.productTitle} is back in stock.`,
        oldPrice: input.oldPrice,
        newPrice: input.newPrice,
      });
    }

    return matches;
  }

  private shouldCreatePriceDrop(
    oldPrice: number | null,
    newPrice: number | null,
    hasCurrencyMismatch: boolean,
  ): boolean {
    if (hasCurrencyMismatch || oldPrice === null || newPrice === null) {
      return false;
    }

    return oldPrice - newPrice > AlertEngineService.PRICE_EPSILON;
  }

  private shouldCreateTargetReached(
    oldPrice: number | null,
    newPrice: number | null,
    targetPrice: number,
    hasCurrencyMismatch: boolean,
  ): boolean {
    if (hasCurrencyMismatch || oldPrice === null || newPrice === null) {
      return false;
    }

    const wasAboveTarget = oldPrice - targetPrice > AlertEngineService.PRICE_EPSILON;
    const isNowAtOrBelowTarget = newPrice <= targetPrice + AlertEngineService.PRICE_EPSILON;

    return wasAboveTarget && isNowAtOrBelowTarget;
  }

  private shouldCreateLowestPrice(
    newPrice: number | null,
    priorLowestPrice: number | null,
    hasCurrencyMismatch: boolean,
  ): boolean {
    if (hasCurrencyMismatch || newPrice === null || priorLowestPrice === null) {
      return false;
    }

    return priorLowestPrice - newPrice > AlertEngineService.PRICE_EPSILON;
  }

  private formatPrice(value: number | null, currency: string | null): string {
    if (value === null) {
      return "N/A";
    }

    const safeCurrency = currency && currency.length === 3 ? currency.toUpperCase() : null;

    if (!safeCurrency) {
      return value.toFixed(2);
    }

    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: safeCurrency,
        maximumFractionDigits: 2,
      }).format(value);
    } catch {
      return `${safeCurrency} ${value.toFixed(2)}`;
    }
  }

  private formatTelegramMessage(params: {
    productTitle: string;
    productUrl: string;
    type: AlertType;
    oldPrice: number | null;
    newPrice: number | null;
  }): string {
    const previous = params.oldPrice === null ? "N/A" : String(params.oldPrice);
    const current = params.newPrice === null ? "N/A" : String(params.newPrice);

    return [
      `Product: ${params.productTitle}`,
      `Price: ${current}`,
      `Previous: ${previous}`,
      `Alert: ${params.type}`,
      "",
      `Link: ${params.productUrl}`,
    ].join("\n");
  }

  private async createAlertWithCooldown(params: {
    watch: Watch;
    rule: AlertRuleMatch;
    productTitle: string;
    productUrl: string;
  }): Promise<"created" | "skipped_cooldown" | "skipped_duplicate"> {
    const now = new Date();
    const safeCooldownHours = Math.max(0, params.watch.cooldownHours);

    const latestSameType = await this.prisma.alert.findFirst({
      where: {
        watchId: params.watch.id,
        type: params.rule.type,
      },
      orderBy: { createdAt: "desc" },
    });

    if (this.isWithinCooldown(latestSameType, now, safeCooldownHours)) {
      this.logger.log(
        JSON.stringify({
          event: "alert_skipped_cooldown",
          watchId: params.watch.id,
          productId: params.watch.productId,
          type: params.rule.type,
          cooldownHours: safeCooldownHours,
          latestAlertAt: latestSameType?.createdAt,
        }),
      );

      return "skipped_cooldown";
    }

    // Duplicate suppression is only used when cooldown is disabled (0h),
    // so cooldown remains the primary anti-spam mechanism.
    if (this.shouldSkipDuplicateRecent(latestSameType, params.rule, now, safeCooldownHours)) {
      this.logger.log(
        JSON.stringify({
          event: "alert_skipped_duplicate_recent",
          watchId: params.watch.id,
          productId: params.watch.productId,
          type: params.rule.type,
          latestAlertAt: latestSameType?.createdAt,
        }),
      );

      return "skipped_duplicate";
    }

    const created = await this.prisma.alert.create({
      data: {
        userId: params.watch.userId,
        productId: params.watch.productId,
        watchId: params.watch.id,
        type: params.rule.type,
        title: params.rule.title,
        message: params.rule.message,
        oldPrice: params.rule.oldPrice,
        newPrice: params.rule.newPrice,
      },
    });

    this.logCreatedAlert(created, params.watch.id);
    await this.notifyTelegram(created, params.watch, params.productTitle, params.productUrl, params.rule);

    return "created";
  }

  private isWithinCooldown(
    latestSameType: Pick<Alert, "createdAt"> | null,
    now: Date,
    cooldownHours: number,
  ): boolean {
    if (!latestSameType || cooldownHours <= 0) {
      return false;
    }

    const cooldownMs = cooldownHours * 60 * 60 * 1000;
    return now.getTime() - latestSameType.createdAt.getTime() < cooldownMs;
  }

  private shouldSkipDuplicateRecent(
    latestSameType: Pick<Alert, "createdAt" | "oldPrice" | "newPrice"> | null,
    rule: Pick<AlertRuleMatch, "oldPrice" | "newPrice">,
    now: Date,
    cooldownHours: number,
  ): boolean {
    if (!latestSameType || cooldownHours > 0) {
      return false;
    }

    const isRecent = now.getTime() - latestSameType.createdAt.getTime() <= AlertEngineService.DUPLICATE_WINDOW_MS;
    if (!isRecent) {
      return false;
    }

    return (
      this.isSamePrice(latestSameType.oldPrice, rule.oldPrice) &&
      this.isSamePrice(latestSameType.newPrice, rule.newPrice)
    );
  }

  private isSamePrice(left: number | null, right: number | null): boolean {
    if (left === null && right === null) {
      return true;
    }

    if (left === null || right === null) {
      return false;
    }

    return Math.abs(left - right) <= AlertEngineService.PRICE_EPSILON;
  }

  private async notifyTelegram(
    alert: Alert,
    watch: Watch,
    productTitle: string,
    productUrl: string,
    rule: AlertRuleMatch,
  ): Promise<void> {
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
      oldPrice: rule.oldPrice,
      newPrice: rule.newPrice,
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

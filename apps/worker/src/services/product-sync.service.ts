import { Injectable, Logger } from "@nestjs/common";
import { Product } from "@prisma/client";
import {
  ScrapeFailedError,
  ScraperRegistry,
  UnsupportedUrlError,
} from "@pricesift/scrapers";
import { PrismaService } from "../integrations/db/prisma.service";
import { AlertEngineService } from "./alert-engine.service";

export interface SyncStats {
  processed: number;
  updated: number;
  unchanged: number;
  failed: number;
}

@Injectable()
export class ProductSyncService {
  private readonly logger = new Logger(ProductSyncService.name);
  private readonly scraperRegistry = new ScraperRegistry();
  private static readonly PRICE_EPSILON = 0.01;

  constructor(
    private readonly prisma: PrismaService,
    private readonly alertEngine: AlertEngineService,
  ) {}

  async syncActiveProducts(batchSize: number): Promise<SyncStats> {
    const stats: SyncStats = {
      processed: 0,
      updated: 0,
      unchanged: 0,
      failed: 0,
    };

    let cursor: string | undefined;

    while (true) {
      const products = await this.prisma.product.findMany({
        where: { isActive: true },
        orderBy: { id: "asc" },
        take: batchSize,
        ...(cursor
          ? {
              cursor: { id: cursor },
              skip: 1,
            }
          : {}),
      });

      if (products.length === 0) {
        break;
      }

      for (const product of products) {
        stats.processed += 1;

        try {
          const changed = await this.syncProduct(product);
          if (changed) {
            stats.updated += 1;
          } else {
            stats.unchanged += 1;
          }
        } catch (error: unknown) {
          stats.failed += 1;

          const message = error instanceof Error ? error.message : "Unknown error";
          this.logger.error(
            JSON.stringify({
              event: "product_sync_failed",
              productId: product.id,
              url: product.url,
              message,
            }),
          );
        }
      }

      cursor = products[products.length - 1]?.id;
    }

    return stats;
  }

  private async syncProduct(product: Product): Promise<boolean> {
    let scraped;

    try {
      const scraper = this.scraperRegistry.resolve(product.url);
      scraped = await scraper.scrape(product.url);
    } catch (error: unknown) {
      if (error instanceof UnsupportedUrlError || error instanceof ScrapeFailedError) {
        throw new Error(error.message);
      }

      throw error;
    }

    const now = new Date();
    const priceChanged = this.hasMeaningfulPriceChange(product.currentPrice, scraped.price);
    const stockChanged = product.currentInStock !== scraped.inStock;
    const currencyChanged = product.currency !== scraped.currency;

    if (priceChanged || stockChanged) {
      const historical = await this.prisma.productSnapshot.aggregate({
        where: { productId: product.id },
        _min: { price: true },
      });
      // `historical._min.price` is computed before we write this run's snapshot,
      // so lowest-price evaluation compares against prior history only.

      await this.prisma.product.update({
        where: { id: product.id },
        data: {
          currentPrice: scraped.price,
          currentInStock: scraped.inStock,
          lastCheckedAt: now,
          ...(currencyChanged ? { currency: scraped.currency } : {}),
          ...(priceChanged ? { lastPriceChangedAt: now } : {}),
          snapshots: {
            create: {
              price: scraped.price,
              currency: scraped.currency,
              inStock: scraped.inStock,
              capturedAt: now,
            },
          },
        },
      });

      try {
        const alertSummary = await this.alertEngine.evaluateProductAlerts({
          productId: product.id,
          productTitle: product.title,
          productUrl: product.url,
          oldPrice: product.currentPrice,
          newPrice: scraped.price,
          oldInStock: product.currentInStock,
          newInStock: scraped.inStock,
          oldCurrency: product.currency,
          newCurrency: scraped.currency,
          priorLowestPrice: historical._min.price ?? null,
        });

        this.logger.log(
          JSON.stringify({
            event: "alerts_evaluated",
            productId: product.id,
            productTitle: product.title,
            oldPrice: product.currentPrice,
            newPrice: scraped.price,
            oldStock: product.currentInStock,
            newStock: scraped.inStock,
            ...alertSummary,
          }),
        );
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown error";
        this.logger.error(
          JSON.stringify({
            event: "alerts_evaluation_failed",
            productId: product.id,
            message,
          }),
        );
      }

      this.logger.log(
        JSON.stringify({
          event: "product_sync_updated",
          productId: product.id,
          oldPrice: product.currentPrice,
          newPrice: scraped.price,
          oldStock: product.currentInStock,
          newStock: scraped.inStock,
        }),
      );

      return true;
    }

    await this.prisma.product.update({
      where: { id: product.id },
      data: {
        lastCheckedAt: now,
      },
    });

    this.logger.log(
      JSON.stringify({
        event: "product_sync_unchanged",
        productId: product.id,
        price: product.currentPrice,
        stock: product.currentInStock,
      }),
    );

    return false;
  }

  private hasMeaningfulPriceChange(previous: number | null, next: number | null): boolean {
    if (previous === null && next === null) {
      return false;
    }

    if (previous === null || next === null) {
      return true;
    }

    return Math.abs(previous - next) > ProductSyncService.PRICE_EPSILON;
  }
}

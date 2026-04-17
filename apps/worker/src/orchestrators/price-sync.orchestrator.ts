import { Injectable, Logger } from "@nestjs/common";
import { ProductSyncService } from "../services/product-sync.service";

@Injectable()
export class PriceSyncOrchestrator {
  private readonly logger = new Logger(PriceSyncOrchestrator.name);

  constructor(private readonly productSyncService: ProductSyncService) {}

  async runOnce() {
    const batchSize = Number.parseInt(process.env.WORKER_BATCH_SIZE ?? "50", 10);
    const safeBatchSize = Number.isNaN(batchSize) || batchSize <= 0 ? 50 : batchSize;

    this.logger.log(
      JSON.stringify({
        event: "price_sync_started",
        batchSize: safeBatchSize,
      }),
    );

    const stats = await this.productSyncService.syncActiveProducts(safeBatchSize);

    this.logger.log(
      JSON.stringify({
        event: "price_sync_finished",
        ...stats,
      }),
    );

    return stats;
  }
}
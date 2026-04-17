import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { SyncProductPricesJob } from "./jobs/sync-product-prices.job";
import { PriceSyncOrchestrator } from "./orchestrators/price-sync.orchestrator";
import { ProductSyncService } from "./services/product-sync.service";
import { PrismaModule } from "./integrations/db/prisma.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env", "../../.env"],
    }),
    PrismaModule,
  ],
  providers: [ProductSyncService, PriceSyncOrchestrator, SyncProductPricesJob],
})
export class WorkerModule {}
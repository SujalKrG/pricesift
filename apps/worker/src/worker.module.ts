import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PrismaModule } from "./integrations/db/prisma.module";
import { SyncProductPricesJob } from "./jobs/sync-product-prices.job";
import { PriceSyncOrchestrator } from "./orchestrators/price-sync.orchestrator";
import { AlertEngineService } from "./services/alert-engine.service";
import { ProductSyncService } from "./services/product-sync.service";
import { TelegramService } from "./services/telegram.service";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env", "../../.env"],
    }),
    PrismaModule,
  ],
  providers: [ProductSyncService, AlertEngineService, TelegramService, PriceSyncOrchestrator, SyncProductPricesJob],
})
export class WorkerModule {}
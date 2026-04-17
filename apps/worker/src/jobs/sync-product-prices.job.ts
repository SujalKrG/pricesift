import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PriceSyncOrchestrator } from "../orchestrators/price-sync.orchestrator";

@Injectable()
export class SyncProductPricesJob implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SyncProductPricesJob.name);
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(private readonly orchestrator: PriceSyncOrchestrator) {}

  onModuleInit() {
    const intervalMinutes = Number.parseInt(process.env.WORKER_SYNC_INTERVAL_MINUTES ?? "15", 10);
    const safeIntervalMinutes = Number.isNaN(intervalMinutes) || intervalMinutes <= 0 ? 15 : intervalMinutes;
    const intervalMs = safeIntervalMinutes * 60 * 1000;

    this.logger.log(
      JSON.stringify({
        event: "sync_job_initialized",
        intervalMinutes: safeIntervalMinutes,
      }),
    );

    void this.runSafely();

    this.timer = setInterval(() => {
      void this.runSafely();
    }, intervalMs);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private async runSafely() {
    if (this.running) {
      this.logger.warn(JSON.stringify({ event: "sync_job_skipped_already_running" }));
      return;
    }

    this.running = true;

    try {
      await this.orchestrator.runOnce();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(JSON.stringify({ event: "sync_job_failed", message }));
    } finally {
      this.running = false;
    }
  }
}
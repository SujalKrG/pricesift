/*
  Warnings:

  - You are about to alter the column `old_price` on the `alerts` table. The data in that column could be lost. The data in that column will be cast from `Decimal(12,2)` to `DoublePrecision`.
  - You are about to alter the column `new_price` on the `alerts` table. The data in that column could be lost. The data in that column will be cast from `Decimal(12,2)` to `DoublePrecision`.
  - You are about to drop the column `source_type` on the `product_snapshots` table. All the data in the column will be lost.
  - You are about to alter the column `price` on the `product_snapshots` table. The data in that column could be lost. The data in that column will be cast from `Decimal(12,2)` to `DoublePrecision`.
  - You are about to drop the column `external_product_id` on the `products` table. All the data in the column will be lost.
  - You are about to alter the column `current_price` on the `products` table. The data in that column could be lost. The data in that column will be cast from `Decimal(12,2)` to `DoublePrecision`.
  - You are about to drop the column `name` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `users` table. All the data in the column will be lost.
  - You are about to alter the column `target_price` on the `watches` table. The data in that column could be lost. The data in that column will be cast from `Decimal(12,2)` to `DoublePrecision`.
  - You are about to drop the `alert_deliveries` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `scrape_runs` table. If the table is not empty, all the data it contains will be lost.
  - Changed the type of `type` on the `alerts` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `store` on the `products` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropForeignKey
ALTER TABLE "alert_deliveries" DROP CONSTRAINT "alert_deliveries_alert_id_fkey";

-- DropForeignKey
ALTER TABLE "alerts" DROP CONSTRAINT "alerts_watch_id_fkey";

-- DropForeignKey
ALTER TABLE "scrape_runs" DROP CONSTRAINT "scrape_runs_product_id_fkey";

-- DropIndex
DROP INDEX "alerts_watch_id_created_at_idx";

-- DropIndex
DROP INDEX "products_last_checked_at_idx";

-- DropIndex
DROP INDEX "products_store_idx";

-- DropIndex
DROP INDEX "products_user_id_is_active_idx";

-- AlterTable
ALTER TABLE "alerts" ALTER COLUMN "watch_id" DROP NOT NULL,
DROP COLUMN "type",
ADD COLUMN     "type" TEXT NOT NULL,
ALTER COLUMN "old_price" SET DATA TYPE DOUBLE PRECISION,
ALTER COLUMN "new_price" SET DATA TYPE DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "product_snapshots" DROP COLUMN "source_type",
ALTER COLUMN "price" SET DATA TYPE DOUBLE PRECISION,
ALTER COLUMN "currency" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "products" DROP COLUMN "external_product_id",
DROP COLUMN "store",
ADD COLUMN     "store" TEXT NOT NULL,
ALTER COLUMN "currency" SET DATA TYPE TEXT,
ALTER COLUMN "current_price" SET DATA TYPE DOUBLE PRECISION,
ALTER COLUMN "current_in_stock" DROP NOT NULL,
ALTER COLUMN "current_in_stock" DROP DEFAULT;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "name",
DROP COLUMN "updated_at";

-- AlterTable
ALTER TABLE "watches" ALTER COLUMN "target_price" SET DATA TYPE DOUBLE PRECISION,
ALTER COLUMN "alert_on_lowest_price" SET DEFAULT true,
ALTER COLUMN "cooldown_hours" SET DEFAULT 12;

-- DropTable
DROP TABLE "alert_deliveries";

-- DropTable
DROP TABLE "scrape_runs";

-- DropEnum
DROP TYPE "AlertType";

-- DropEnum
DROP TYPE "DeliveryChannel";

-- DropEnum
DROP TYPE "DeliveryStatus";

-- DropEnum
DROP TYPE "ScrapeRunStatus";

-- DropEnum
DROP TYPE "SnapshotSourceType";

-- DropEnum
DROP TYPE "Store";

-- CreateIndex
CREATE INDEX "alerts_product_id_created_at_idx" ON "alerts"("product_id", "created_at");

-- CreateIndex
CREATE INDEX "alerts_watch_id_idx" ON "alerts"("watch_id");

-- CreateIndex
CREATE INDEX "products_user_id_created_at_idx" ON "products"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "products_normalized_url_idx" ON "products"("normalized_url");

-- CreateIndex
CREATE INDEX "products_is_active_last_checked_at_idx" ON "products"("is_active", "last_checked_at");

-- CreateIndex
CREATE INDEX "watches_created_at_idx" ON "watches"("created_at");

-- AddForeignKey
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_watch_id_fkey" FOREIGN KEY ("watch_id") REFERENCES "watches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

/*
  Warnings:

  - Made the column `generated_at` on table `recipe_generation_history` required. This step will fail if there are existing NULL values in that column.
  - Made the column `created_at` on table `recipe_generation_history` required. This step will fail if there are existing NULL values in that column.
  - Made the column `subscription_status` on table `users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `subscription_tier` on table `users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `subscription_cancel_at_period_end` on table `users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `ai_generations_used` on table `users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `recipes_saved_count` on table `users` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "recipe_generation_history" DROP CONSTRAINT "recipe_generation_history_user_id_fkey";

-- AlterTable
ALTER TABLE "progress_photos" ADD COLUMN     "measurement_id" TEXT;

-- AlterTable
ALTER TABLE "recipe_generation_history" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "generated_at" SET NOT NULL,
ALTER COLUMN "generated_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "recipe_name" SET DATA TYPE TEXT,
ALTER COLUMN "recipe_data" SET DATA TYPE JSONB,
ALTER COLUMN "created_at" SET NOT NULL,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "profile_picture_url" TEXT,
ALTER COLUMN "subscription_status" SET NOT NULL,
ALTER COLUMN "subscription_status" SET DATA TYPE TEXT,
ALTER COLUMN "subscription_platform" SET DATA TYPE TEXT,
ALTER COLUMN "subscription_tier" SET NOT NULL,
ALTER COLUMN "subscription_tier" SET DATA TYPE TEXT,
ALTER COLUMN "stripe_customer_id" SET DATA TYPE TEXT,
ALTER COLUMN "stripe_subscription_id" SET DATA TYPE TEXT,
ALTER COLUMN "subscription_start_date" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "subscription_end_date" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "subscription_cancel_at_period_end" SET NOT NULL,
ALTER COLUMN "trial_start_date" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "trial_end_date" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "ai_generations_used" SET NOT NULL,
ALTER COLUMN "ai_generations_reset_date" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "recipes_saved_count" SET NOT NULL;

-- CreateTable
CREATE TABLE "feedback" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "feedback_type" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'new',
    "admin_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "feedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "feedback_user_id_idx" ON "feedback"("user_id");

-- CreateIndex
CREATE INDEX "feedback_feedback_type_idx" ON "feedback"("feedback_type");

-- CreateIndex
CREATE INDEX "feedback_status_idx" ON "feedback"("status");

-- CreateIndex
CREATE INDEX "feedback_created_at_idx" ON "feedback"("created_at");

-- CreateIndex
CREATE INDEX "progress_photos_measurement_id_idx" ON "progress_photos"("measurement_id");

-- AddForeignKey
ALTER TABLE "progress_photos" ADD CONSTRAINT "progress_photos_measurement_id_fkey" FOREIGN KEY ("measurement_id") REFERENCES "body_measurements"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipe_generation_history" ADD CONSTRAINT "recipe_generation_history_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "idx_recipe_generation_history_generated_at" RENAME TO "recipe_generation_history_generated_at_idx";

-- RenameIndex
ALTER INDEX "idx_recipe_generation_history_user_id" RENAME TO "recipe_generation_history_user_id_idx";

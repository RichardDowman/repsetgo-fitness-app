-- Add discount tracking for retention offers
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "discount_offer_used" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "discount_offer_used_at" TIMESTAMP(3);

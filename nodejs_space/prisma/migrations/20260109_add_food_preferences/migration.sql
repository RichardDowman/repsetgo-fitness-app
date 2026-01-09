-- Create food_preferences table
CREATE TABLE IF NOT EXISTS "food_preferences" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  "user_id" TEXT NOT NULL,
  "food_item" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "preference" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT "food_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "food_preferences_user_id_food_item_key" ON "food_preferences"("user_id", "food_item");
CREATE INDEX "food_preferences_user_id_idx" ON "food_preferences"("user_id");
CREATE INDEX "food_preferences_category_idx" ON "food_preferences"("category");

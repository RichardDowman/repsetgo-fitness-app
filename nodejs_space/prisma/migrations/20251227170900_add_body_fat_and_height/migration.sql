-- Add body_fat_percentage and height to body_measurements
ALTER TABLE "body_measurements" ADD COLUMN "body_fat_percentage" DOUBLE PRECISION;
ALTER TABLE "body_measurements" ADD COLUMN "height" DOUBLE PRECISION;

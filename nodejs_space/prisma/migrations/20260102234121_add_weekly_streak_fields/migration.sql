-- AlterTable
ALTER TABLE "users" ADD COLUMN     "current_weekly_streak" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "last_streak_check_date" TIMESTAMP(3),
ADD COLUMN     "longest_weekly_streak" INTEGER NOT NULL DEFAULT 0;

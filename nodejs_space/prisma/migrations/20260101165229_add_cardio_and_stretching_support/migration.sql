/*
  Warnings:

  - Made the column `favorite_recipes` on table `users` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "ExerciseType" AS ENUM ('RESISTANCE', 'CARDIO', 'STRETCHING');

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "favorite_recipes" SET NOT NULL;

-- CreateTable
CREATE TABLE "exercise_library" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "ExerciseType" NOT NULL DEFAULT 'RESISTANCE',
    "category" TEXT,
    "muscle_group" TEXT,
    "description" TEXT,
    "video_url" TEXT,
    "thumbnail_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exercise_library_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "exercise_library_name_key" ON "exercise_library"("name");

-- CreateIndex
CREATE INDEX "exercise_library_type_idx" ON "exercise_library"("type");

-- CreateIndex
CREATE INDEX "exercise_library_muscle_group_idx" ON "exercise_library"("muscle_group");

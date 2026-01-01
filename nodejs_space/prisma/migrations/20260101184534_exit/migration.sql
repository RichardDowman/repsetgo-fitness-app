-- AlterTable
ALTER TABLE "exercise_library" ADD COLUMN     "common_mistakes" JSONB,
ADD COLUMN     "created_by" TEXT,
ADD COLUMN     "difficulty_level" TEXT,
ADD COLUMN     "form_cues" JSONB,
ADD COLUMN     "instructions" TEXT,
ADD COLUMN     "is_custom" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "favorite_exercises" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "exercise_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favorite_exercises_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "favorite_exercises_user_id_idx" ON "favorite_exercises"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "favorite_exercises_user_id_exercise_id_key" ON "favorite_exercises"("user_id", "exercise_id");

-- CreateIndex
CREATE INDEX "exercise_library_is_custom_idx" ON "exercise_library"("is_custom");

-- CreateIndex
CREATE INDEX "exercise_library_created_by_idx" ON "exercise_library"("created_by");

-- AddForeignKey
ALTER TABLE "favorite_exercises" ADD CONSTRAINT "favorite_exercises_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorite_exercises" ADD CONSTRAINT "favorite_exercises_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercise_library"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "exercise_library" ADD COLUMN     "form_video_id" TEXT,
ADD COLUMN     "primary_muscle_group" TEXT;

-- CreateIndex
CREATE INDEX "exercise_library_form_video_id_idx" ON "exercise_library"("form_video_id");

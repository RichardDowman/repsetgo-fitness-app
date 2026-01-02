-- DropForeignKey
ALTER TABLE "videos" DROP CONSTRAINT "videos_uploaded_by_fkey";

-- AlterTable
ALTER TABLE "videos" ALTER COLUMN "description" DROP NOT NULL,
ALTER COLUMN "thumbnail_url" DROP NOT NULL,
ALTER COLUMN "uploaded_by" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "videos" ADD CONSTRAINT "videos_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "pt_admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;

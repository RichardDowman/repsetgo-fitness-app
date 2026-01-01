-- CreateTable
CREATE TABLE "user_shares" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "share_type" TEXT NOT NULL,
    "content_id" TEXT,
    "platform" TEXT NOT NULL,
    "is_social" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_shares_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_shares_user_id_idx" ON "user_shares"("user_id");

-- CreateIndex
CREATE INDEX "user_shares_share_type_idx" ON "user_shares"("share_type");

-- CreateIndex
CREATE INDEX "user_shares_platform_idx" ON "user_shares"("platform");

-- CreateIndex
CREATE INDEX "user_shares_is_social_idx" ON "user_shares"("is_social");

-- CreateIndex
CREATE INDEX "user_shares_created_at_idx" ON "user_shares"("created_at");

-- AddForeignKey
ALTER TABLE "user_shares" ADD CONSTRAINT "user_shares_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

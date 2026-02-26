-- AlterTable
ALTER TABLE "comment_reports" ADD COLUMN     "resolution" VARCHAR(20),
ADD COLUMN     "status" VARCHAR(20) DEFAULT 'pending',
ADD COLUMN     "treated_at" TIMESTAMP(6),
ADD COLUMN     "treated_by" INTEGER;

-- AlterTable
ALTER TABLE "recipe_reports" ADD COLUMN     "resolution" VARCHAR(20),
ADD COLUMN     "status" VARCHAR(20) DEFAULT 'pending',
ADD COLUMN     "treated_at" TIMESTAMP(6),
ADD COLUMN     "treated_by" INTEGER;

-- CreateTable
CREATE TABLE "notifications" (
    "notification_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "message" TEXT NOT NULL,
    "target_type" VARCHAR(20) NOT NULL,
    "target_id" INTEGER NOT NULL,
    "read_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("notification_id")
);

-- AddForeignKey
ALTER TABLE "comment_reports" ADD CONSTRAINT "comment_reports_treated_by_fkey" FOREIGN KEY ("treated_by") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "recipe_reports" ADD CONSTRAINT "recipe_reports_treated_by_fkey" FOREIGN KEY ("treated_by") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

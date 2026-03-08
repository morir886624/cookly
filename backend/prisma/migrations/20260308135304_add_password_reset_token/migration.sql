-- AlterTable
ALTER TABLE "users" ADD COLUMN     "password_reset_expires" TIMESTAMP(6),
ADD COLUMN     "password_reset_token" VARCHAR(255);

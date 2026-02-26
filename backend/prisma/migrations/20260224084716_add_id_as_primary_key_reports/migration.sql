/*
  Warnings:

  - The primary key for the `comment_reports` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `recipe_reports` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - A unique constraint covering the columns `[reviews_id,user_id]` on the table `comment_reports` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[recipe_id,user_id]` on the table `recipe_reports` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "comment_reports" DROP CONSTRAINT "comment_reports_pkey",
ADD COLUMN     "report_id" SERIAL NOT NULL,
ADD CONSTRAINT "comment_reports_pkey" PRIMARY KEY ("report_id");

-- AlterTable
ALTER TABLE "recipe_reports" DROP CONSTRAINT "recipe_reports_pkey",
ADD COLUMN     "report_id" SERIAL NOT NULL,
ADD CONSTRAINT "recipe_reports_pkey" PRIMARY KEY ("report_id");

-- CreateIndex
CREATE UNIQUE INDEX "comment_reports_reviews_id_user_id_key" ON "comment_reports"("reviews_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "recipe_reports_recipe_id_user_id_key" ON "recipe_reports"("recipe_id", "user_id");

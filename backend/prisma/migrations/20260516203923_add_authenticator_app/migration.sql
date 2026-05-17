-- AlterTable
ALTER TABLE "User" ADD COLUMN "mfaToken" TEXT;
ALTER TABLE "User" ADD COLUMN "mfaTokenExpires" DATETIME;

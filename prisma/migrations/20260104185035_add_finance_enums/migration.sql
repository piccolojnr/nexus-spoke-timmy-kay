/*
Warnings:

- Changed the type of `type` on the `Account` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
- Changed the type of `type` on the `Transaction` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "AccountType" AS ENUM ('ASSET', 'LIABILITY', 'REVENUE', 'EXPENSE');

-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('INCOME', 'EXPENSE', 'TRANSFER', 'ADJUSTMENT');

-- Drop existing index to avoid conflicts during type change
DROP INDEX IF EXISTS "Transaction_type_idx";

-- Update existing data to match Enum values (uppercase)
UPDATE "Account" SET "type" = UPPER("type");

UPDATE "Transaction" SET "type" = UPPER("type");

-- AlterTable
ALTER TABLE "Account"
ALTER COLUMN "type" TYPE "AccountType" USING "type"::text::"AccountType";

-- AlterTable
ALTER TABLE "Transaction"
ALTER COLUMN "type" TYPE "TransactionType" USING "type"::text::"TransactionType";

-- CreateIndex
CREATE INDEX "Transaction_type_idx" ON "Transaction" ("type");
-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN     "counterparty" TEXT,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "paymentMethod" TEXT;

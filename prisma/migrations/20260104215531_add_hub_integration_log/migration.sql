-- CreateEnum
CREATE TYPE "IntegrationLogType" AS ENUM ('KPI_SNAPSHOT', 'LEDGER_EVENT');

-- CreateEnum
CREATE TYPE "IntegrationStatus" AS ENUM ('SUCCESS', 'FAILED');

-- CreateTable
CREATE TABLE "HubIntegrationLog" (
    "id" TEXT NOT NULL,
    "type" "IntegrationLogType" NOT NULL,
    "reference" TEXT NOT NULL,
    "status" "IntegrationStatus" NOT NULL,
    "details" JSONB,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HubIntegrationLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "HubIntegrationLog_type_occurredAt_idx" ON "HubIntegrationLog"("type", "occurredAt");

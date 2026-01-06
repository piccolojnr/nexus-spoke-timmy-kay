import { NextResponse } from "next/server";
import db from "@/lib/db";
import { withAuth } from "@/lib/api";

export const GET = withAuth(async () => {
    const hubBaseUrl = process.env.HUB_BASE_URL;
    const hubApiKey = process.env.HUB_API_KEY;
    const isConfigured = !!hubBaseUrl && !!hubApiKey;

    // Mask the URL: show only the protocol and first few chars of domain, or just "Configured"
    // Prompt says "Hub base URL (masked)"
    const maskedUrl = hubBaseUrl
        ? hubBaseUrl.replace(/^(https?:\/\/)([^.]+)(.*)/, "$1$2***")
        : null;

    const lastKpi = await db.hubIntegrationLog.findFirst({
        where: { type: "KPI_SNAPSHOT" },
        orderBy: { occurredAt: "desc" },
    });

    const lastLedger = await db.hubIntegrationLog.findFirst({
        where: { type: "LEDGER_EVENT" },
        orderBy: { occurredAt: "desc" },
    });

    return NextResponse.json({
        status: isConfigured ? "CONNECTED" : "MISCONFIGURED",
        hubUrl: maskedUrl,
        lastKpiSnapshot: lastKpi ? {
            period: lastKpi.reference,
            occurredAt: lastKpi.occurredAt,
            status: lastKpi.status,
            details: lastKpi.details
        } : null,
        lastLedgerEvent: lastLedger ? {
            reference: lastLedger.reference,
            occurredAt: lastLedger.occurredAt,
            status: lastLedger.status,
            details: lastLedger.details
        } : null
    });
}, "ADMIN");

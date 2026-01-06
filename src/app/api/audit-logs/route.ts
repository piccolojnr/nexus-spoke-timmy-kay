import { NextResponse } from "next/server";
import { getAuditLogs } from "@/modules/audit-logs/audit-log.service";
import { withAuth } from "@/lib/api";

export const GET = withAuth(async (request) => {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const actorId = searchParams.get("actorId") || undefined;
    const action = searchParams.get("action") || undefined;
    const entityType = searchParams.get("entityType") || undefined;
    const from = searchParams.get("from") || undefined;
    const to = searchParams.get("to") || undefined;

    const result = await getAuditLogs({
        page,
        limit,
        actorId,
        action,
        entityType,
        from,
        to
    });

    return NextResponse.json(result);
}, "ADMIN");

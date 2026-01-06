import { NextResponse } from "next/server";
import { clearSession, getSession } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";

export async function POST(request: Request) {
    const session = await getSession();
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    if (session) {
        logAuditEvent({
            actorId: session.id,
            actorEmail: session.email,
            action: "USER_LOGOUT",
            entityType: "User",
            entityId: session.id,
            ipAddress: ip,
            userAgent: userAgent,
        });
    }

    await clearSession();
    return NextResponse.json({ message: "Logged out" });
}
import db from "@/lib/db";

export interface AuditEvent {
    actorId?: string;
    actorEmail?: string;
    action: string;
    entityType: string;
    entityId?: string;
    metadata?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
}

export async function logAuditEvent(event: AuditEvent) {
    try {
        await db.auditLog.create({
            data: {
                actorId: event.actorId,
                actorEmail: event.actorEmail,
                action: event.action,
                entityType: event.entityType,
                entityId: event.entityId,
                metadata: event.metadata ?? undefined,
                ipAddress: event.ipAddress,
                userAgent: event.userAgent,
            },
        });
    } catch (error) {
        console.error("Failed to log audit event:", error);
        // Do not throw
    }
}

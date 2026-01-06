import { NextResponse } from "next/server";
import { updateUserSchema } from "@/lib/schemas/user";
import { z } from "zod";
import db from "@/lib/db";
import { logAuditEvent } from "@/lib/audit";
import { withAuth } from "@/lib/api";

export const PATCH = withAuth(async (request, { params, session }) => {
    const { id } = await params;

    try {
        const body = await request.json();
        const { name, role, status } = updateUserSchema.parse(body);

        // Self-demotion/suspension check
        if (id === session.id) {
            if (role && role !== "ADMIN") {
                // Check if last admin
                const adminCount = await db.user.count({
                    where: { role: "ADMIN", status: "ACTIVE" },
                });
                if (adminCount <= 1) {
                    return NextResponse.json(
                        { error: "Cannot demote the last admin" },
                        { status: 400 }
                    );
                }
            }
            if (status === "SUSPENDED" || status === "INACTIVE") {
                const adminCount = await db.user.count({
                    where: { role: "ADMIN", status: "ACTIVE" },
                });
                if (adminCount <= 1) {
                    return NextResponse.json(
                        { error: "Cannot suspend/deactivate the last admin" },
                        { status: 400 }
                    );
                }
            }
        }

        const updatedUser = await db.user.update({
            where: { id },
            data: {
                name,
                role,
                status,
            },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                status: true,
            },
        });

        const ip = request.headers.get("x-forwarded-for") || "unknown";
        const userAgent = request.headers.get("user-agent") || "unknown";

        if (role) {
            logAuditEvent({
                actorId: session.id,
                actorEmail: session.email,
                action: "USER_ROLE_CHANGED",
                entityType: "User",
                entityId: updatedUser.id,
                ipAddress: ip,
                userAgent: userAgent,
                metadata: { newRole: role }
            });
        }

        if (status) {
            logAuditEvent({
                actorId: session.id,
                actorEmail: session.email,
                action: "USER_STATUS_CHANGED",
                entityType: "User",
                entityId: updatedUser.id,
                ipAddress: ip,
                userAgent: userAgent,
                metadata: { newStatus: status }
            });
        }

        return NextResponse.json(updatedUser);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.issues.map(issue => issue.message).join(", ") }, { status: 400 });
        }
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}, "ADMIN");

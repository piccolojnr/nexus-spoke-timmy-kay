import { NextResponse } from "next/server";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { updateProfileSchema, changePasswordSchema } from "@/lib/schemas/user";
import { z } from "zod";
import db from "@/lib/db";
import { logAuditEvent } from "@/lib/audit";
import { withAuth } from "@/lib/api";

export const GET = withAuth(async (request, { session }) => {
    const user = await db.user.findUnique({
        where: { id: session.id },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            status: true,
            createdAt: true,
        },
    });

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
});

export const PATCH = withAuth(async (request, { session }) => {
    try {
        const body = await request.json();

        // Check if it's a password update
        if (body.currentPassword) {
            const { currentPassword, newPassword } = changePasswordSchema.parse(body);

            const user = await db.user.findUnique({
                where: { id: session.id },
            });

            if (!user || !user.passwordHash) {
                return NextResponse.json({ error: "User not found" }, { status: 404 });
            }

            const isValid = await verifyPassword(currentPassword, user.passwordHash);
            if (!isValid) {
                return NextResponse.json(
                    { error: "Invalid current password" },
                    { status: 400 }
                );
            }

            const passwordHash = await hashPassword(newPassword);
            await db.user.update({
                where: { id: session.id },
                data: { passwordHash },
            });

            const ip = request.headers.get("x-forwarded-for") || "unknown";
            const userAgent = request.headers.get("user-agent") || "unknown";

            logAuditEvent({
                actorId: session.id,
                actorEmail: session.email,
                action: "USER_PASSWORD_CHANGED",
                entityType: "User",
                entityId: session.id,
                ipAddress: ip,
                userAgent: userAgent,
            });

            return NextResponse.json({ message: "Password updated" });
        }

        // Profile update
        const { name } = updateProfileSchema.parse(body);
        const updatedUser = await db.user.update({
            where: { id: session.id },
            data: { name },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                status: true,
            },
        });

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
});

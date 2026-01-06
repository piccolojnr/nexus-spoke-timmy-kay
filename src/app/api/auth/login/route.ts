import { NextResponse } from "next/server";
import { z } from "zod";
import { setSession, signToken, verifyPassword } from "@/lib/auth";
import db from "@/lib/db";
import { logAuditEvent } from "@/lib/audit";


const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

export async function POST(request: Request) {
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    try {
        const body = await request.json();
        const { email, password } = loginSchema.parse(body);

        const user = await db.user.findUnique({
            where: { email },
        });

        if (!user || !user.passwordHash) {
            logAuditEvent({
                action: "LOGIN_FAILED",
                entityType: "User",
                actorEmail: email,
                ipAddress: ip,
                userAgent: userAgent,
                metadata: { reason: "Invalid credentials (user not found or no password)" }
            });
            return NextResponse.json(
                { error: "Invalid credentials" },
                { status: 401 }
            );
        }

        if (user.status !== "ACTIVE") {
            logAuditEvent({
                action: "LOGIN_FAILED",
                entityType: "User",
                actorId: user.id,
                actorEmail: user.email,
                entityId: user.id,
                ipAddress: ip,
                userAgent: userAgent,
                metadata: { reason: "Account suspended" }
            });
            return NextResponse.json(
                { error: "Account suspended" },
                { status: 403 }
            );
        }

        const isValid = await verifyPassword(password, user.passwordHash);

        if (!isValid) {
            logAuditEvent({
                action: "LOGIN_FAILED",
                entityType: "User",
                actorId: user.id,
                actorEmail: user.email,
                entityId: user.id,
                ipAddress: ip,
                userAgent: userAgent,
                metadata: { reason: "Invalid credentials (password mismatch)" }
            });
            return NextResponse.json(
                { error: "Invalid credentials" },
                { status: 401 }
            );
        }

        // Update last login
        await db.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });

        const token = await signToken({
            id: user.id,
            email: user.email,
            role: user.role,
            name: user.name,
        });

        await setSession(token);

        logAuditEvent({
            actorId: user.id,
            actorEmail: user.email,
            action: "USER_LOGIN",
            entityType: "User",
            entityId: user.id,
            ipAddress: ip,
            userAgent: userAgent,
        });

        return NextResponse.json({
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.issues.map(issue => issue.message).join(", ") }, { status: 400 });
        }
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
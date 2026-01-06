import { NextResponse } from "next/server";
import { getUsers, createUser } from "@/modules/users/user.service";
import { createUserSchema } from "@/lib/schemas/user";
import { withAuth } from "@/lib/api";
import { z } from "zod";

export const GET = withAuth(async (request) => {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || undefined;

    const result = await getUsers({ page, limit, search });
    return NextResponse.json(result);
}, "ADMIN");

export const POST = withAuth(async (request, { session }) => {
    try {
        const body = await request.json();
        const data = createUserSchema.parse(body);
        
        const ip = request.headers.get("x-forwarded-for") || "unknown";
        const userAgent = request.headers.get("user-agent") || "unknown";

        const user = await createUser(data, {
            id: session.id,
            email: session.email,
            ipAddress: ip,
            userAgent: userAgent
        });
        
        return NextResponse.json(user, { status: 201 });
    } catch (error: any) {
        if (error.message === "User already exists") {
            return NextResponse.json({ error: error.message }, { status: 409 });
        }
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.issues.map(issue => issue.message).join(", ") }, { status: 400 });
        }
        return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
}, "ADMIN");

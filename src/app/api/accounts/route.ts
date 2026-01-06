import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api";
import { createAccountSchema } from "@/lib/schemas/account";
import * as accountService from "@/modules/accounts/account.service";

export const GET = withAuth(async () => {
    const accounts = await accountService.listAccounts();
    return NextResponse.json(accounts);
});

export const POST = withAuth(async (request, { session }) => {
    try {
        const body = await request.json();
        const validated = createAccountSchema.parse(body);

        const ip = request.headers.get("x-forwarded-for") || "unknown";
        const userAgent = request.headers.get("user-agent") || "unknown";

        const account = await accountService.createAccount(validated, {
            id: session.id,
            email: session.email,
            ipAddress: ip,
            userAgent: userAgent,
        });

        return NextResponse.json(account, { status: 201 });
    } catch (error: any) {
        if (error.name === "ZodError") {
            return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 });
        }
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
});
import { NextResponse } from "next/server";
import db from "@/lib/db";
import { withAuth } from "@/lib/api";

export const GET = withAuth(async (request, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;

    const account = await db.account.findUnique({
        where: { id },
    });

    if (!account) {
        return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    return NextResponse.json(account);
});

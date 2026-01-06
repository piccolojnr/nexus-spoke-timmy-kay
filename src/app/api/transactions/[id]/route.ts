import { NextResponse } from "next/server";
import db from "@/lib/db";
import { withAuth } from "@/lib/api";

export const GET = withAuth(async (request, { params }) => {
    const { id } = await params;

    const transaction = await db.transaction.findUnique({
        where: { id },
        include: {
            account: {
                select: { name: true, currency: true },
            },
        },
    });

    if (!transaction) {
        return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    return NextResponse.json(transaction);
});

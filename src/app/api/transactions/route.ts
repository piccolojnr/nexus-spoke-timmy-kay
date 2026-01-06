import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api";
import { createTransactionSchema } from "@/lib/schemas/transaction";
import * as transactionService from "@/modules/transactions/transaction.service";
import { TransactionType } from "@prisma/client";

export const GET = withAuth(async (request) => {
    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get("accountId") || undefined;
    const type = searchParams.get("type") as TransactionType | undefined;
    const from = searchParams.get("from") ? new Date(searchParams.get("from")!) : undefined;
    const to = searchParams.get("to") ? new Date(searchParams.get("to")!) : undefined;
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : undefined;
    const page = searchParams.get("page") ? parseInt(searchParams.get("page")!) : undefined;

    const result = await transactionService.listTransactions({
        accountId,
        type,
        from,
        to,
        limit,
        page,
    });

    return NextResponse.json(result);
});

export const POST = withAuth(async (request, { session }) => {
    try {
        const body = await request.json();
        const validated = createTransactionSchema.parse(body);

        const ip = request.headers.get("x-forwarded-for") || "unknown";
        const userAgent = request.headers.get("user-agent") || "unknown";

        const transaction = await transactionService.createTransaction(validated, {
            id: session.id,
            email: session.email,
            role: session.role,
            ipAddress: ip,
            userAgent: userAgent,
        });

        const status = Array.isArray(transaction) ? 201 : 201; // Should allow multiple if transfer
        return NextResponse.json(transaction, { status });
    } catch (error: any) {
        if (error.name === "ZodError") {
            return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 });
        }
        if (error.message === "Only admins can create adjustments" || error.message.includes("invalid or inactive")) {
            return NextResponse.json({ error: error.message }, { status: 400 }); // Status code might vary
        }
        if (error.message === "Reference already exists") {
            return NextResponse.json({ error: "Reference already exists" }, { status: 409 });
        }
        console.error("Transaction Error", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
});


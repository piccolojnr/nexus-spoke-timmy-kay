import db from "@/lib/db";
import { logAuditEvent } from "@/lib/audit";
import { CreateTransactionInput } from "@/lib/schemas/transaction";
import { Prisma, TransactionType } from "@prisma/client";

type Actor = {
    id: string;
    email: string;
    role: string;
    ipAddress?: string;
    userAgent?: string;
};

export async function createTransaction(data: CreateTransactionInput, actor: Actor) {
    if (data.type === "ADJUSTMENT" && actor.role !== "ADMIN") {
        throw new Error("Only admins can create adjustments");
    }

    if (data.type === "TRANSFER") {
        return await createTransferTransaction(data, actor);
    } else {
        return await createSingleTransaction(data, actor);
    }
}

async function createSingleTransaction(data: Extract<CreateTransactionInput, { type: "INCOME" | "EXPENSE" | "ADJUSTMENT" }>, actor: Actor) {
    // Check if account exists and is active
    const account = await db.account.findUnique({ where: { id: data.accountId } });
    if (!account || !account.isActive) {
        throw new Error("Account invalid or inactive");
    }

    // Check for duplicate reference
    const existing = await db.transaction.findUnique({
        where: { reference: data.reference },
    });
    if (existing) {
        throw new Error("Reference already exists");
    }

    const amount = data.type === "EXPENSE" ? -Math.abs(data.amount) : Math.abs(data.amount);

    const result = await db.$transaction(async (tx) => {
        const transaction = await tx.transaction.create({
            data: {
                accountId: data.accountId,
                type: data.type,
                amount: amount,
                currency: account.currency,
                description: data.description,
                reference: data.reference,
                occurredAt: new Date(data.occurredAt),
                status: "completed",
                counterparty: data.counterparty,
                paymentMethod: data.paymentMethod,
                notes: data.notes,
            },
        });

        await tx.account.update({
            where: { id: data.accountId },
            data: { balance: { increment: amount } },
        });

        return transaction;
    });

    await logAuditEvent({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "TRANSACTION_CREATED",
        entityType: "Transaction",
        entityId: result.id,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
        metadata: {
            type: result.type,
            amount: result.amount,
            account: account.name,
            reference: result.reference
        }
    });

    return result;
}

async function createTransferTransaction(data: Extract<CreateTransactionInput, { type: "TRANSFER" }>, actor: Actor) {
    const { amount, sourceAccountId, destinationAccountId, reference, occurredAt, description, ...rest } = data;

    // Check if accounts exist and are active
    const [sourceAccount, destAccount] = await Promise.all([
        db.account.findUnique({ where: { id: sourceAccountId } }),
        db.account.findUnique({ where: { id: destinationAccountId } }),
    ]);

    if (!sourceAccount || !sourceAccount.isActive) {
        throw new Error("Source account invalid or inactive");
    }
    if (!destAccount || !destAccount.isActive) {
        throw new Error("Destination account invalid or inactive");
    }

    // Check for duplicate reference (transfer group)
    const existing = await db.transaction.findFirst({
        where: { transferGroup: reference },
    });
    if (existing) {
        throw new Error("Reference already exists");
    }

    const result = await db.$transaction(async (tx) => {
        // Create Source Transaction (Negative)
        const t1 = await tx.transaction.create({
            data: {
                accountId: sourceAccountId,
                amount: -amount,
                currency: sourceAccount.currency,
                description: description || `Transfer to ${destAccount.name}`,
                reference: `${reference}-OUT`,
                transferGroup: reference,
                occurredAt: new Date(occurredAt),
                status: "completed",
                ...rest,
                type: "TRANSFER",
            },
        });

        // Create Destination Transaction (Positive)
        const t2 = await tx.transaction.create({
            data: {
                accountId: destinationAccountId,
                amount: amount,
                currency: destAccount.currency,
                description: description || `Transfer from ${sourceAccount.name}`,
                reference: `${reference}-IN`,
                transferGroup: reference,
                occurredAt: new Date(occurredAt),
                status: "completed",
                ...rest,
                type: "TRANSFER",
            },
        });

        // Update Balances
        await tx.account.update({
            where: { id: sourceAccountId },
            data: { balance: { decrement: amount } },
        });

        await tx.account.update({
            where: { id: destinationAccountId },
            data: { balance: { increment: amount } },
        });

        return [t1, t2];
    });

    await logAuditEvent({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "TRANSFER_CREATED",
        entityType: "Transaction",
        entityId: reference, // Using reference as ID for grouped transfer
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
        metadata: {
            amount,
            source: sourceAccount.name,
            destination: destAccount.name,
            reference
        }
    });

    return result;
}

import { PaginationParams, PaginatedResponse } from "@/types";

export async function listTransactions(params: {
    accountId?: string;
    type?: TransactionType;
    from?: Date;
    to?: Date;
} & PaginationParams): Promise<PaginatedResponse<any>> {
    const page = params.page || 1;
    const limit = params.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.TransactionWhereInput = {};
    if (params.accountId) where.accountId = params.accountId;
    if (params.type) where.type = params.type;
    if (params.from || params.to) {
        where.occurredAt = {};
        if (params.from) where.occurredAt.gte = params.from;
        if (params.to) where.occurredAt.lte = params.to;
    }

    const [data, total] = await Promise.all([
        db.transaction.findMany({
            where,
            take: limit,
            skip,
            include: {
                account: {
                    select: { name: true },
                },
            },
            orderBy: [
                { occurredAt: "desc" },
                { createdAt: "desc" },
            ],
        }),
        db.transaction.count({ where }),
    ]);

    return {
        data,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
}

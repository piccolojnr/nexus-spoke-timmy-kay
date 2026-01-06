import db from "@/lib/db";
import { logAuditEvent } from "@/lib/audit";
import { CreateAccountInput, UpdateAccountInput } from "@/lib/schemas/account";

type Actor = {
    id: string;
    email: string;
    ipAddress?: string;
    userAgent?: string;
};

export async function createAccount(data: CreateAccountInput, actor: Actor) {
    const account = await db.account.create({
        data: {
            name: data.name,
            type: data.type,
            currency: data.currency,
            metadata: data.description ? { description: data.description } : undefined,
        },
    });

    await logAuditEvent({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "ACCOUNT_CREATED",
        entityType: "Account",
        entityId: account.id,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
        metadata: {
            name: account.name,
            type: account.type,
            currency: account.currency
        }
    });

    return account;
}

export async function listAccounts() {
    return await db.account.findMany({
        orderBy: { createdAt: "desc" },
    });
}

export async function getAccountById(id: string) {
    return await db.account.findUnique({
        where: { id },
    });
}

export async function updateAccount(id: string, data: UpdateAccountInput, actor: Actor) {
    const current = await db.account.findUnique({ where: { id } });
    if (!current) throw new Error("Account not found");

    const account = await db.account.update({
        where: { id },
        data: {
            name: data.name,
            isActive: data.isActive,
            metadata: data.description ? { ...(current.metadata as object), description: data.description } : current.metadata ?? undefined,
        },
    });

    await logAuditEvent({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "ACCOUNT_UPDATED",
        entityType: "Account",
        entityId: account.id,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
        metadata: {
            changes: data,
            previous: {
                name: current.name,
                isActive: current.isActive,
            }
        }
    });

    return account;
}

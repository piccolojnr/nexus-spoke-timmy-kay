import db from "@/lib/db";
import { logAuditEvent } from "@/lib/audit";
import { ClientStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { createClientSchema, updateClientSchema } from "@/lib/schemas/client";

type CreateClientInput = z.infer<typeof createClientSchema>;
type UpdateClientInput = z.infer<typeof updateClientSchema>;

type Actor = {
    id: string;
    email: string;
};

export async function createClient(data: CreateClientInput, actor: Actor) {
    const client = await db.client.create({
        data: {
            name: data.name,
            primaryEmail: data.primaryEmail,
            primaryPhone: data.primaryPhone,
            metadata: data.metadata ?? Prisma.JsonNull,
            status: ClientStatus.ACTIVE,
        },
    });

    await logAuditEvent({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "CLIENT_CREATED",
        entityType: "Client",
        entityId: client.id,
        metadata: { name: client.name, email: client.primaryEmail },
    });

    return client;
}

export async function getClientById(id: string) {
    return await db.client.findUnique({
        where: { id },
    });
}

export async function updateClientDetails(id: string, data: UpdateClientInput, actor: Actor) {
    const current = await db.client.findUnique({ where: { id } });
    if (!current) throw new Error("Client not found");

    const client = await db.client.update({
        where: { id },
        data: {
            ...data,
            metadata: data.metadata ?? undefined,
        },
    });

    await logAuditEvent({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "CLIENT_UPDATED",
        entityType: "Client",
        entityId: client.id,
        metadata: {
            changes: data,
            previous: {
                name: current.name,
                primaryEmail: current.primaryEmail,
                primaryPhone: current.primaryPhone,
            },
        },
    });

    return client;
}

export async function changeClientStatus(id: string, status: ClientStatus, actor: Actor) {
    const current = await db.client.findUnique({ where: { id } });
    if (!current) throw new Error("Client not found");

    const client = await db.client.update({
        where: { id },
        data: { status },
    });

    await logAuditEvent({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "CLIENT_STATUS_CHANGED",
        entityType: "Client",
        entityId: client.id,
        metadata: {
            from: current.status,
            to: status,
        },
    });

    return client;
}

export async function listClients(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: ClientStatus;
}) {
    const page = params.page || 1;
    const limit = params.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.ClientWhereInput = {};

    if (params.status) {
        where.status = params.status;
    }

    if (params.search) {
        where.OR = [
            { name: { contains: params.search, mode: "insensitive" } },
            { primaryEmail: { contains: params.search, mode: "insensitive" } },
        ];
    }

    const [clients, total] = await Promise.all([
        db.client.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        }),
        db.client.count({ where }),
    ]);

    return {
        data: clients,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
}

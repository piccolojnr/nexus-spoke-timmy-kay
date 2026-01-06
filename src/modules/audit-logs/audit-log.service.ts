import db from "@/lib/db";
import { Prisma } from "@prisma/client";
import { PaginationParams, PaginatedResponse } from "@/types";

export interface GetAuditLogsParams extends PaginationParams {
    actorId?: string;
    action?: string;
    entityType?: string;
    from?: string;
    to?: string;
}

export async function getAuditLogs(params: GetAuditLogsParams): Promise<PaginatedResponse<any>> {
    const page = params.page || 1;
    const limit = params.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.AuditLogWhereInput = {};

    if (params.actorId) where.actorId = params.actorId;
    if (params.action) where.action = params.action;
    if (params.entityType) where.entityType = params.entityType;
    if (params.from || params.to) {
        where.createdAt = {};
        if (params.from) where.createdAt.gte = new Date(params.from);
        if (params.to) where.createdAt.lte = new Date(params.to);
    }

    const [data, total] = await Promise.all([
        db.auditLog.findMany({
            where,
            orderBy: { createdAt: "desc" },
            skip,
            take: limit,
        }),
        db.auditLog.count({ where }),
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

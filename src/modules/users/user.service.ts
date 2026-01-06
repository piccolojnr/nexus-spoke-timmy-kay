import db from "@/lib/db";
import { createUserSchema } from "@/lib/schemas/user";
import { z } from "zod";
import { hashPassword } from "@/lib/auth";
import { Prisma } from "@prisma/client";
import { PaginationParams, PaginatedResponse } from "@/types";
import { logAuditEvent } from "@/lib/audit";

export type CreateUserInput = z.infer<typeof createUserSchema>;

export async function getUsers(params: PaginationParams): Promise<PaginatedResponse<any>> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {};
    if (params.search) {
        where.OR = [
            { name: { contains: params.search, mode: "insensitive" } },
            { email: { contains: params.search, mode: "insensitive" } },
        ];
    }

    const [data, total] = await Promise.all([
        db.user.findMany({
            where,
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                status: true,
                createdAt: true,
                lastLoginAt: true,
            },
            orderBy: { createdAt: "desc" },
            skip,
            take: limit,
        }),
        db.user.count({ where }),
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

export async function createUser(data: CreateUserInput, actor: { id: string, email: string, ipAddress?: string, userAgent?: string }) {
    const { email, name, role, password } = data;

    const existingUser = await db.user.findUnique({
        where: { email },
    });

    if (existingUser) {
        throw new Error("User already exists");
    }

    const passwordHash = await hashPassword(password);

    const newUser = await db.user.create({
        data: {
            email,
            name,
            role,
            status: "ACTIVE",
            passwordHash,
        },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            createdAt: true,
        },
    });

    await logAuditEvent({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "USER_CREATED",
        entityType: "User",
        entityId: newUser.id,
        ipAddress: actor.ipAddress,
        userAgent: actor.userAgent,
        metadata: {
            name: newUser.name,
            email: newUser.email,
            role: newUser.role
        }
    });

    return newUser;
}

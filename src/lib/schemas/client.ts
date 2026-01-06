import { z } from "zod";

export const clientStatusSchema = z.enum(["ACTIVE", "INACTIVE"]);

export const createClientSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    primaryEmail: z.string().email("Invalid email address"),
    primaryPhone: z.string().optional(),
    metadata: z.record(z.string(), z.any()).optional(),
});

export const updateClientSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters").optional(),
    primaryEmail: z.string().email("Invalid email address").optional(),
    primaryPhone: z.string().optional(),
    metadata: z.record(z.string(), z.any()).optional(),
});

export const changeClientStatusSchema = z.object({
    status: clientStatusSchema,
});

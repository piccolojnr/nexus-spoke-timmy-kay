import { z } from "zod";

export const accountTypeSchema = z.enum(["ASSET"]);

export const createAccountSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    type: accountTypeSchema,
    currency: z.string().length(3),
    description: z.string().optional(),
});

export const updateAccountSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters").optional(),
    isActive: z.boolean().optional(),
    description: z.string().optional(),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;

import { z } from "zod";

export const transactionTypeSchema = z.enum(["INCOME", "EXPENSE", "TRANSFER", "ADJUSTMENT"]);

const baseTransactionSchema = z.object({
    amount: z.number().positive("Amount must be positive"),
    description: z.string().optional(),
    occurredAt: z.string().datetime(), // ISO string
    reference: z.string().min(1, "Reference is required"),
    counterparty: z.string().trim().max(255).optional(),
    paymentMethod: z.string().trim().max(100).optional(),
    notes: z.string().trim().max(500).optional(),
});

export const createSingleTransactionSchema = baseTransactionSchema.extend({
    type: z.enum(["INCOME", "EXPENSE", "ADJUSTMENT"]),
    accountId: z.string().uuid(),
});

export const createTransferSchema = baseTransactionSchema.extend({
    type: z.literal("TRANSFER"),
    sourceAccountId: z.string().uuid(),
    destinationAccountId: z.string().uuid(),
}).refine((data) => data.sourceAccountId !== data.destinationAccountId, {
    message: "Source and destination accounts must be different",
    path: ["destinationAccountId"],
});

export const createTransactionSchema = z.discriminatedUnion("type", [
    createSingleTransactionSchema,
    createTransferSchema,
]);

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;

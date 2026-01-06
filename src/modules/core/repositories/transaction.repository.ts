import db from "@/lib/db";
import { Transaction, Prisma } from "@prisma/client";
import { randomUUID } from "crypto";

export class TransactionRepository {

    /**
     * Creates a single transaction and updates the account balance atomically.
     * Enforces: Append-only, Balance updated on creation.
     */
    async create(data: Prisma.TransactionUncheckedCreateInput): Promise<Transaction> {
        return db.$transaction(async (tx) => {
            // 1. Create the transaction
            const transaction = await tx.transaction.create({ data });

            // 2. Update the account balance
            await tx.account.update({
                where: { id: data.accountId },
                data: {
                    balance: {
                        increment: data.amount,
                    },
                },
            });

            return transaction;
        });
    }

    /**
     * Creates a TRANSFER between two accounts as two balanced transactions.
     * Enforces:
     * - Two transactions
     * - Shared transferGroup
     * - Equal and opposite amounts
     * - Atomicity
     */
    async createTransfer(
        fromAccountId: string,
        toAccountId: string,
        amount: number, // Positive value expected
        description: string,
        occurredAt: Date,
        referenceBase: string
    ): Promise<[Transaction, Transaction]> {
        const transferGroup = randomUUID();
        const absAmount = Math.abs(amount);

        return db.$transaction(async (tx) => {
            // 1. Debit Sender (Negative amount)
            const senderTx = await tx.transaction.create({
                data: {
                    accountId: fromAccountId,
                    type: "TRANSFER",
                    amount: -absAmount,
                    description: `Transfer to ${toAccountId}: ${description}`,
                    reference: `${referenceBase}-OUT`,
                    transferGroup,
                    occurredAt,
                    status: "completed",
                },
            });

            await tx.account.update({
                where: { id: fromAccountId },
                data: { balance: { increment: -absAmount } },
            });

            // 2. Credit Receiver (Positive amount)
            const receiverTx = await tx.transaction.create({
                data: {
                    accountId: toAccountId,
                    type: "TRANSFER",
                    amount: absAmount,
                    description: `Transfer from ${fromAccountId}: ${description}`,
                    reference: `${referenceBase}-IN`,
                    transferGroup,
                    occurredAt,
                    status: "completed",
                },
            });

            await tx.account.update({
                where: { id: toAccountId },
                data: { balance: { increment: absAmount } },
            });

            return [senderTx, receiverTx];
        });
    }

    async findById(id: string): Promise<Transaction | null> {
        return db.transaction.findUnique({ where: { id } });
    }

    async listByAccount(accountId: string): Promise<Transaction[]> {
        return db.transaction.findMany({
            where: { accountId },
            orderBy: { occurredAt: "desc" },
        });
    }


    async queryConsultingFees(start: Date, end: Date) {
        return db.transaction.findMany({
            where: {
                type: 'EXPENSE',
                description: {
                    contains: 'Consulting Fee',
                    mode: 'insensitive'
                },
                occurredAt: {
                    gte: start,
                    lte: end
                }
            }
        });
    }
}

export const transactionRepository = new TransactionRepository();

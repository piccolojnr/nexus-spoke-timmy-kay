import db from "@/lib/db";
import { Account, Prisma } from "@prisma/client";

export class AccountRepository {
    async create(data: Prisma.AccountCreateInput): Promise<Account> {
        return db.account.create({ data });
    }

    async findById(id: string): Promise<Account | null> {
        return db.account.findUnique({ where: { id } });
    }

    async list(): Promise<Account[]> {
        return db.account.findMany();
    }

    async getBalance(id: string): Promise<number> {
        const account = await db.account.findUnique({
            where: { id },
            select: { balance: true },
        });
        return account ? Number(account.balance) : 0;
    }

    async findByType(type: "ASSET"): Promise<Account | null> {
        return db.account.findFirst({ where: { type } });
    }

    async findByName(name: string): Promise<Account | null> {
        return db.account.findFirst({ where: { name } });
    }


}

export const accountRepository = new AccountRepository();

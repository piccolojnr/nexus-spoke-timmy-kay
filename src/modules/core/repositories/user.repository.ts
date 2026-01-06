import db from "@/lib/db";
import { User, Prisma } from "@prisma/client";

export class UserRepository {
    async create(data: Prisma.UserCreateInput): Promise<User> {
        return db.user.create({ data });
    }

    async findById(id: string): Promise<User | null> {
        return db.user.findUnique({ where: { id } });
    }

    async findByEmail(email: string): Promise<User | null> {
        return db.user.findUnique({ where: { email } });
    }

    async list(): Promise<User[]> {
        return db.user.findMany();
    }
}

export const userRepository = new UserRepository();

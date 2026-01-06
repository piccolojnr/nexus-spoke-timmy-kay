import { PrismaClient } from '@prisma/client'
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg'
import 'dotenv/config'
import * as bcrypt from 'bcryptjs';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({
    adapter,
});


async function main() {
    // Seed Accounts
    const accounts = [
        { name: 'Cash', type: 'ASSET' },
        { name: 'Bank', type: 'ASSET' },
    ] as const;

    console.debug('Seeding default accounts...')

    for (const acc of accounts) {
        // Check if account exists to avoid duplicates on re-seed
        const existing = await prisma.account.findFirst({
            where: { name: acc.name, type: acc.type }
        })

        if (!existing) {
            await prisma.account.create({
                data: {
                    name: acc.name,
                    type: acc.type,
                    currency: 'GHS',
                },
            })
            console.debug('Created account: ' + acc.name)
        } else {
            console.debug('Account already exists: ' + acc.name)
        }
    }

    // Seed Users
    const passwordHash = await bcrypt.hash('password123', 10);
    const users = [
        { email: 'admin@example.com', name: 'Admin User', role: 'ADMIN', status: 'ACTIVE' },
        { email: 'user@example.com', name: 'Staff User', role: 'USER', status: 'ACTIVE' },
    ] as const

    console.debug('Seeding default users...');

    for (const user of users) {
        const existing = await prisma.user.findUnique({
            where: { email: user.email }
        });

        if (!existing) {
            await prisma.user.create({
                data: {
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    status: user.status,
                    passwordHash,
                }
            });
            console.debug('Created user: ' + user.email);
        } else {
            console.debug('User already exists: ' + user.email);
        }
    }
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })

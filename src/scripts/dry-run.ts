
// Set Environment Variables BEFORE imports
import 'dotenv/config';
process.env.DRY_RUN = 'true';
process.env.HUB_BASE_URL = 'https://mock-hub.example.com';
process.env.HUB_API_KEY = 'mock-api-key';

import { laundryLedgerService } from '../modules/core/services/laundry-ledger.service';
import { transactionRepository } from '../modules/core/repositories/transaction.repository';
import { accountRepository } from '../modules/core/repositories/account.repository';
import db from '@/lib/db';

async function main() {
    console.debug('🚀 STARTING END-TO-END DRY RUN VALIDATION (PHASE 7)\n');

    try {
        // 0. Setup Data (Seed Transactions)
        console.debug('👉 [STEP 0] Seeding Test Data for 2026-01...');

        // Get Account IDs
        // const revenueAcc = await db.account.findFirst({ where: { type: 'revenue' } });
        const cashAcc = await accountRepository.findByName('Cash');

        if (!cashAcc) {
            throw new Error('Missing default accounts. Run seed first.');
        }

        // Create Income (Revenue)
        // Use try-catch to ignore unique constraint errors if run multiple times
        try {
            await transactionRepository.create({
                accountId: cashAcc.id,
                type: 'INCOME',
                amount: 1500.00,
                currency: 'GHS',
                description: 'Wash & Fold Service - Batch 1',
                reference: 'SALE-001',
                occurredAt: new Date('2026-01-10T10:00:00Z'),
                status: 'completed'
            });
        } catch { }

        try {
            await transactionRepository.create({
                accountId: cashAcc.id,
                type: 'INCOME',
                amount: 2000.00,
                currency: 'GHS',
                description: 'Dry Cleaning - Batch 1',
                reference: 'SALE-002',
                occurredAt: new Date('2026-01-15T14:00:00Z'),
                status: 'completed'
            });
        } catch { }

        // Create Expense (Supplies)
        try {
            await transactionRepository.create({
                accountId: cashAcc.id,
                type: 'EXPENSE',
                amount: -500.00,
                currency: 'GHS',
                description: 'Detergent Purchase',
                reference: 'EXP-001',
                occurredAt: new Date('2026-01-05T09:00:00Z'),
                status: 'completed'
            });
        } catch { }

        // Create Consulting Fee Payment (Expense)
        try {
            await transactionRepository.create({
                accountId: cashAcc.id,
                type: 'EXPENSE',
                amount: -300.00,
                currency: 'GHS',
                description: 'Consulting Fee Payment for Jan 2026',
                reference: 'EXP-CONSULT-001',
                occurredAt: new Date('2026-01-25T12:00:00Z'),
                status: 'completed'
            });
        } catch { }

        console.debug('✅ Test Data Seeded.\n');

        // 1. Test Monthly Closing (KPIs + Ledger)
        console.debug('👉 [STEP 1] Executing Monthly Closing for 2026-01...');

        const result = await laundryLedgerService.closeMonth('2026-01');

        console.debug('\n📊 KPI SNAPSHOT OUTPUT:');
        console.debug(JSON.stringify(result.snapshot, null, 2));

        console.debug('\n📒 LEDGER EVENTS OUTPUT:');
        console.debug(JSON.stringify(result.events, null, 2));

        // Validation
        const revenueKpi = result.snapshot.metrics.find(m => m.key === 'monthly_revenue');
        const expenseKpi = result.snapshot.metrics.find(m => m.key === 'operating_expenses');
        const profitKpi = result.snapshot.metrics.find(m => m.key === 'net_profit');
        const customerKpi = result.snapshot.metrics.find(m => m.key === 'customer_count');

        if (revenueKpi?.value !== 3500) throw new Error(`Expected Revenue 3500, got ${revenueKpi?.value}`);
        if (expenseKpi?.value !== 800) throw new Error(`Expected Expenses 800, got ${expenseKpi?.value}`); // 500 + 300
        if (profitKpi?.value !== 2700) throw new Error(`Expected Profit 2700, got ${profitKpi?.value}`);
        if (customerKpi?.value !== 2) throw new Error(`Expected Customer Count 2, got ${customerKpi?.value}`);

        const feeEvent = result.events.find(e => e.type === 'CONSULTING_FEE');
        if (!feeEvent) throw new Error('Missing CONSULTING_FEE event');
        if (feeEvent.amount !== 300) throw new Error(`Expected Fee Amount 300, got ${feeEvent.amount}`);
        if (feeEvent.reference !== 'CONSULT-FEE-2026-01') throw new Error(`Expected Fee Ref CONSULT-FEE-2026-01, got ${feeEvent.reference}`);

        console.debug('\n✅ VALIDATION SUCCESSFUL: All numbers match expected business infoic.');

    } catch (error) {
        console.error('❌ DRY RUN FAILED:', error);
        process.exit(1);
    } finally {
        await db.$disconnect();
    }
}

main();

import db from "@/lib/db";

/**
 * Laundry Business Read Model
 * 
 * Answers business questions for the Laundry domain.
 * - Total Revenue
 * - Total Expenses
 * - Net Profit
 * - Customer Count (Proxy: Number of income transactions)
 */
export class LaundryReadModel {

    /**
     * Get total revenue for a given month (YYYY-MM).
     */
    async getMonthlyRevenue(period: string): Promise<number> {
        const { start, end } = this.getPeriodRange(period);

        const result = await db.transaction.aggregate({
            _sum: {
                amount: true
            },
            where: {
                type: 'INCOME',
                occurredAt: {
                    gte: start,
                    lte: end
                }
            }
        });

        return Number(result._sum.amount) || 0;
    }

    /**
     * Get total operating expenses for a given month.
     */
    async getOperatingExpenses(period: string): Promise<number> {
        const { start, end } = this.getPeriodRange(period);

        const result = await db.transaction.aggregate({
            _sum: {
                amount: true
            },
            where: {
                type: 'EXPENSE',
                occurredAt: {
                    gte: start,
                    lte: end
                }
            }
        });

        // Expenses are stored as negative numbers (or positive if we follow the schema strictly? 
        // Let's check the schema/repo. 
        // TransactionRepository.create increments balance. 
        // If I pay expense, balance goes down. So amount should be negative.
        // But usually "Total Expenses" is reported as a positive number.
        // So we take the absolute value.
        return Math.abs(Number(result._sum.amount) || 0);
    }

    /**
     * Get net profit for a given month.
     * Revenue - Expenses
     */
    async getNetProfit(period: string): Promise<number> {
        const revenue = await this.getMonthlyRevenue(period);
        const expenses = await this.getOperatingExpenses(period);
        return revenue - expenses;
    }

    /**
     * Get gross margin percentage.
     * (Revenue - Expenses) / Revenue * 100
     * Note: For a simple laundry, COGS might be mixed with OpEx. 
     * We'll treat all expenses as OpEx for now, so Gross Margin ~ Net Margin.
     */
    async getGrossMargin(period: string): Promise<number> {
        const revenue = await this.getMonthlyRevenue(period);
        const profit = await this.getNetProfit(period);

        if (revenue === 0) return 0;
        return (profit / revenue) * 100;
    }

    /**
     * Get customer count for a given month.
     * Proxy: Count of unique income transactions (assuming walk-ins).
     * If we had a Customer model, we'd count unique customer IDs.
     * Here we count transactions.
     */
    async getCustomerCount(period: string): Promise<number> {
        const { start, end } = this.getPeriodRange(period);

        const count = await db.transaction.count({
            where: {
                type: 'INCOME',
                occurredAt: {
                    gte: start,
                    lte: end
                }
            }
        });

        return count;
    }

    /**
     * Helper to convert YYYY-MM to Date range.
     */
    private getPeriodRange(period: string): { start: Date; end: Date } {
        const [year, month] = period.split('-').map(Number);
        const start = new Date(Date.UTC(year, month - 1, 1));
        const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
        return { start, end };
    }
}

export const laundryReadModel = new LaundryReadModel();

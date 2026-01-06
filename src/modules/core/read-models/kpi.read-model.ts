import { KpiKey } from '../../hub/contracts/kpi.contract';

/**
 * KPI Read Model Interface
 * 
 * Defines the contract for fetching KPI data from the business domain.
 * 
 * ARCHITECTURAL RULES:
 * - This interface is implemented by the Core module.
 * - The Hub module consumes this interface to build snapshots.
 */

export interface KpiReadModel {
    /**
     * Fetches the value for a specific KPI and period.
     * Returns 0 if no data is available.
     */
    getValue(key: KpiKey, period: string): Promise<number>;
}

import { laundryReadModel } from './laundry.read-model';

// Placeholder implementation (to be replaced by real business logic)
export const kpiReadModel: KpiReadModel = {
    async getValue(key: KpiKey, period: string): Promise<number> {
        switch (key) {
            case 'monthly_revenue':
                return laundryReadModel.getMonthlyRevenue(period);
            case 'net_profit':
                return laundryReadModel.getNetProfit(period);
            case 'operating_expenses':
                return laundryReadModel.getOperatingExpenses(period);
            case 'gross_margin':
                return laundryReadModel.getGrossMargin(period);
            case 'customer_count':
                return laundryReadModel.getCustomerCount(period);
            default:
                console.warn(`[ReadModel] No mapping for KPI key: ${key}`);
                return 0;
        }
    }
};

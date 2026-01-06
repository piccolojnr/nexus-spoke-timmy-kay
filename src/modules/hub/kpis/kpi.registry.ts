import { KpiKey } from '../contracts/kpi.contract';

/**
 * KPI Registry
 * 
 * Defines the available KPIs that this Spoke can report.
 * 
 * ARCHITECTURAL RULES:
 * - Explicit KPI registry (opt-in only)
 * - No dynamic registration
 * - Registry is authoritative for this spoke
 */

export interface KpiDefinition {
    description: string;
    unit: 'currency' | 'count' | 'percentage' | 'ratio';
}

export const KPI_REGISTRY: Record<KpiKey, KpiDefinition> = {
    monthly_revenue: {
        description: 'Total revenue recognized in the month',
        unit: 'currency',
    },
    net_profit: {
        description: 'Net profit after all expenses',
        unit: 'currency',
    },
    operating_expenses: {
        description: 'Total operating expenses',
        unit: 'currency',
    },
    gross_margin: {
        description: 'Gross margin percentage',
        unit: 'percentage',
    },
    customer_count: {
        description: 'Active customers at end of period',
        unit: 'count',
    },
};

export const REGISTERED_KPI_KEYS = Object.keys(KPI_REGISTRY) as KpiKey[];

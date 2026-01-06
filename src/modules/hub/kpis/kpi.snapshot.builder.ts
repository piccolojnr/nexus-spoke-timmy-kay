
import { KpiReadModel } from '@/modules/core/read-models/kpi.read-model';
import { KPI_REGISTRY, REGISTERED_KPI_KEYS } from './kpi.registry';
import { KpiMetric, KpiSnapshot } from '../contracts/kpi.contract';

/**
 * KPI Snapshot Builder
 * 
 * Responsible for assembling a complete KPI snapshot for a given period.
 * 
 * RESPONSIBILITIES:
 * - Validate period format (YYYY-MM)
 * - Query business read models only
 * - Compute KPI values deterministically
 * - Return a complete snapshot
 * 
 * ARCHITECTURAL RULES:
 * - Pure function (no side effects, no Hub calls)
 * - All registered KPIs must be present
 * - Missing data must resolve to 0 or documented defaults
 * - No partial snapshots
 */

export class KpiSnapshotBuilder {
    /**
     * Builds a complete KPI snapshot for the given period.
     * 
     * @param period The period in YYYY-MM format.
     * @param readModel The data source to fetch KPI values from.
     * @returns A promise that resolves to the complete KPI snapshot.
     * @throws Error if the period format is invalid.
     */
    public static async build(period: string, readModel: KpiReadModel): Promise<KpiSnapshot> {
        // 1. Validate Period Format (YYYY-MM)
        if (!/^\d{4}-\d{2}$/.test(period)) {
            throw new Error(`Invalid period format: ${period}. Expected YYYY-MM.`);
        }

        // 2. Iterate over all registered KPIs and fetch values
        const metrics: KpiMetric[] = [];

        for (const key of REGISTERED_KPI_KEYS) {
            try {
                const value = await readModel.getValue(key, period);

                // Ensure value is numeric and finite
                const safeValue = Number.isFinite(value) ? value : 0;

                metrics.push({
                    key,
                    value: safeValue,
                    unit: KPI_REGISTRY[key].unit,
                });
            } catch (error) {
                // "Missing data must resolve to 0 or documented defaults"
                // We log the error internally but do not fail the snapshot build for a single metric failure?
                // The prompt says "Validation errors -> throw immediately", "Data unavailability -> documented defaults".
                // So we default to 0.
                console.error(`Failed to fetch KPI ${key} for ${period}:`, error);
                metrics.push({
                    key,
                    value: 0,
                    unit: KPI_REGISTRY[key].unit,
                });
            }
        }

        // 3. Return the complete snapshot
        return {
            period,
            metrics,
        }
    }
}
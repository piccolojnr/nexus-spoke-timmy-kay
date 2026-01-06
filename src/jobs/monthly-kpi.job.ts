import { KpiSnapshotBuilder } from '../modules/hub/kpis/kpi.snapshot.builder';
import { hubClient } from '../modules/hub/client/hub.client';
import { kpiReadModel } from '../modules/core/read-models/kpi.read-model';
import { logAuditEvent } from "@/lib/audit";

/**
 * Monthly KPI Job
 * 
 * Orchestrates the collection and transmission of monthly KPIs.
 * 
 * RESPONSIBILITIES:
 * - Validate period
 * - Build snapshot
 * - Send to Hub
 * - Surface errors
 * 
 * ARCHITECTURAL RULES:
 * - No scheduling (invoked externally)
 * - No internal retries (caller decides)
 * - No implicit date math
 */

export async function runMonthlyKpiJob(period: string): Promise<void> {
    console.debug(`[Job] Starting Monthly KPI Job for period: ${period}`);

    // 1. Validate Period (YYYY-MM)
    if (!/^\d{4}-\d{2}$/.test(period)) {
        throw new Error(`Invalid period format: ${period}. Expected YYYY-MM.`);
    }

    try {
        // 2. Build Snapshot
        // Uses the pure builder and the injected read model
        console.debug('[Job] Building KPI snapshot...');
        const snapshot = await KpiSnapshotBuilder.build(period, kpiReadModel);

        // 3. Send to Hub
        // Uses the Hub Client directly. No internal retries in this job layer.
        console.debug('[Job] Sending snapshot to Hub...');
        await hubClient.sendKpiSnapshot(snapshot);

        logAuditEvent({
            action: "KPI_SNAPSHOT_RUN",
            entityType: "System",
            metadata: { period }
        });

        console.debug(`[Job] Monthly KPI Job completed successfully for ${period}.`);
    } catch (error) {
        logAuditEvent({
            action: "KPI_SNAPSHOT_FAILED",
            entityType: "System",
            metadata: { period, error: error instanceof Error ? error.message : String(error) }
        });
        console.error(`[Job] Failed to run Monthly KPI Job for ${period}:`, error);
        // 4. Error Propagation
        // Allow errors to bubble up so the scheduler/caller can handle them.
        throw error;
    }
}
import { z } from 'zod';

/**
 * KPI Contract
 * 
 * Defines the shape and validation rules for KPI data.
 * 
 * INVARIANTS:
 * - Snapshot overwrites previous snapshot for same period
 * - Metrics are treated as a complete set
 * - Partial updates are forbidden
 * - Idempotent by (companyId + period)
 * - Safe to retry
 * - Last-write-wins semantics
 */

// 1. KPI Key Contract
// Keys are explicitly enumerated. No dynamic or computed keys.
export const KpiKeySchema = z.enum([
    'monthly_revenue',
    'net_profit',
    'operating_expenses',
    'gross_margin',
    'customer_count',
    // Add other hub-approved identifiers here
]);

export type KpiKey = z.infer<typeof KpiKeySchema>;

// 2. KPI Metric Shape
// Value must be numeric. No units in payload. No derived ratios.
export const KpiMetricSchema = z.object({
    key: KpiKeySchema,
    value: z.number(),
    unit: z.string().optional(), // e.g., "USD", "count" (for documentation only)
});

export type KpiMetric = z.infer<typeof KpiMetricSchema>;

// 3. KPI Snapshot Payload
// Period is mandatory and must be validated (calendar-safe YYYY-MM).
// One snapshot per company per period.
export const KpiSnapshotSchema = z.object({
    period: z.string().regex(/^\d{4}-\d{2}$/, "Period must be in YYYY-MM format"),
    metrics: z.array(KpiMetricSchema),
});

export type KpiSnapshot = z.infer<typeof KpiSnapshotSchema>;

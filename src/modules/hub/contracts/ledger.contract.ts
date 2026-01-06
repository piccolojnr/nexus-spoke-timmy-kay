import { z } from 'zod';

/**
 * Ledger Event Contract
 * 
 * Defines the shape and validation rules for financial events.
 * 
 * INVARIANTS:
 * - Events are append-only
 * - No updates
 * - No deletes
 * - Reversals are new events
 * - Idempotent by (companyId + reference)
 * - Duplicate references must not double-count
 */

// 1. Ledger Event Type
// Enum only. No free-form strings. Types are hub-governed.
export const LedgerEventTypeSchema = z.enum([
    'CONSULTING_FEE',
    'CONSULTING_ADVANCE',
    'ADJUSTMENT',
]);

export type LedgerEventType = z.infer<typeof LedgerEventTypeSchema>;

// 2. Ledger Event Payload
// Amount is signed. Currency is ISO-like. Reference is deterministic.
// No timestamps (hub owns time).
export const LedgerEventSchema = z.object({
    amount: z.number(),
    currency: z.string().length(3), // ISO 4217 currency code (e.g., "GHS", "USD")
    type: LedgerEventTypeSchema,
    reference: z.string().min(1), // Deterministic reference ID
});

export type LedgerEvent = z.infer<typeof LedgerEventSchema>;

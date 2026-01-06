import { hubClient } from '../client/hub.client';
import { LedgerEvent, LedgerEventSchema } from './ledger.types';
import { HubValidationError } from '../client/hub.errors';

/**
 * Ledger Publisher
 * 
 * Publishes financial events to the Hub.
 * 
 * RESPONSIBILITIES:
 * - Validate input using Phase 2 contracts
 * - Enforce invariants before sending
 * - Call the Hub Client
 * - Surface normalized errors
 * 
 * ARCHITECTURAL RULES:
 * - Append-only (no updates or deletes)
 * - Must ensure deterministic references (caller responsibility, but enforced here by contract)
 * - No balance logic
 * - No reconciliation
 */

export class LedgerPublisher {
    /**
     * Publishes a single immutable financial event to the Hub.
     * 
     * @param event The ledger event to publish.
     * @throws HubValidationError if the event is invalid or violates invariants.
     * @throws HubClientError (and subclasses) for network or hub-side errors.
     */
    public static async publishLedgerEvent(event: LedgerEvent): Promise<void> {
        // 1. Validate Input against Contract
        const validation = LedgerEventSchema.safeParse(event);
        if (!validation.success) {
            throw new HubValidationError('Invalid Ledger Event payload', { errors: validation.error.format() });
        }

        // 2. Enforce Invariants

        // Invariant: Zero amounts are forbidden (unless explicitly documented, which they are not yet)
        if (event.amount === 0) {
            throw new HubValidationError('Ledger event amount cannot be zero.');
        }

        // Invariant: Reference must be present (handled by Zod schema min(1))

        // Invariant: Currency must be ISO-like (handled by Zod schema length(3))

        // 3. Delegate to Hub Client
        // The Hub Client handles authentication, versioning, and error normalization.
        await hubClient.sendLedgerEvent(event);
    }
}

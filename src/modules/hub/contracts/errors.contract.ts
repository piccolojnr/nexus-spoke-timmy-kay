import { z } from 'zod';

/**
 * Error & Failure Contract
 * 
 * Defines normalized error categories for hub interaction.
 * 
 * RULES:
 * - Errors are machine-readable
 * - No UI strings
 * - Caller decides retry behavior
 */

export const HubErrorCodeSchema = z.enum([
    'AUTH_INVALID',
    'AUTH_REVOKED',
    'VALIDATION_FAILED',
    'DUPLICATE_EVENT',
    'RATE_LIMITED',
    'HUB_UNAVAILABLE',
]);

export type HubErrorCode = z.infer<typeof HubErrorCodeSchema>;

export interface HubErrorDetails {
    code: HubErrorCode;
    message: string; // Developer-facing message, not for UI
    details?: unknown;
}

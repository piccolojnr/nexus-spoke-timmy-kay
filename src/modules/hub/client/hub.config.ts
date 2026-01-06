import { hubEnv } from './hub.env';
import { HUB_CONTRACT_VERSION } from '../contracts/version';

/**
 * Hub Client Configuration
 * 
 * Central configuration for the Hub Client.
 * 
 * RESPONSIBILITIES:
 * - Load and validate environment variables
 * - Fail fast on misconfiguration
 * - Expose a typed config object
 * 
 * RULES:
 * - Server-runtime only
 * - No defaults
 * - No browser exposure
 */

// Ensure we are on the server
if (typeof window !== 'undefined') {
    throw new Error('Hub Client Config must only be used on the server');
}

export const hubConfig = {
    baseUrl: hubEnv.HUB_BASE_URL,
    apiKey: hubEnv.HUB_API_KEY,
    environment: hubEnv.NODE_ENV,
    contractVersion: HUB_CONTRACT_VERSION,

    // Retry configuration (Bounded and deterministic)
    retry: {
        maxAttempts: 3,
        initialDelayMs: 1000,
        maxDelayMs: 5000,
    },

    // Timeouts
    timeoutMs: 10000,
} as const;

export type HubConfig = typeof hubConfig;

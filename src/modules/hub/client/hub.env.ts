/**
 * Environment Contract
 * 
 * Defines and validates required environment variables.
 * 
 * ARCHITECTURAL RULES:
 * - API key must never be exposed to the browser (Server-runtime only)
 * - No defaults allowed for critical variables
 */


type EnvVar = "HUB_BASE_URL" | "HUB_API_KEY" | "NODE_ENV";

function getEnvVar(key: EnvVar): string {
    const value = process.env[key];

    if (!value) {
        // In production, we want to fail hard if config is missing.
        // In development, we might want to warn, but for this template, we enforce strictness.
        throw new Error(`Missing required environment variable: ${key}`);
    }

    return value;
}

// Ensure this code only runs on the server
if (typeof window !== 'undefined') {
    throw new Error('env.ts must only be imported on the server');
}

export const hubEnv = {
    HUB_BASE_URL: getEnvVar('HUB_BASE_URL'),
    HUB_API_KEY: getEnvVar('HUB_API_KEY'),
    NODE_ENV: getEnvVar('NODE_ENV'),
} as const;

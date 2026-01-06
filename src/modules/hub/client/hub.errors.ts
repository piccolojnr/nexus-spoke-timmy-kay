import { HubErrorCode } from '../contracts/errors.contract';

/**
 * Hub Client Errors
 * 
 * Defines error classes for Hub interactions.
 * 
 * ARCHITECTURAL RULES:
 * - This file must not import from 'app/'
 * - Errors should be normalized.
 */

export class HubClientError extends Error {
    public readonly code: HubErrorCode | string;
    public readonly details?: Record<string, unknown>;

    constructor(message: string, code: HubErrorCode | string = 'HUB_CLIENT_ERROR', details?: Record<string, unknown>) {
        super(message);
        this.name = 'HubClientError';
        this.code = code;
        this.details = details;
    }
}

export class HubAuthenticationError extends HubClientError {
    constructor(message: string = 'Failed to authenticate with Hub') {
        super(message, 'AUTH_INVALID');
        this.name = 'HubAuthenticationError';
    }
}

export class HubConnectionError extends HubClientError {
    constructor(message: string = 'Failed to connect to Hub') {
        super(message, 'HUB_UNAVAILABLE');
        this.name = 'HubConnectionError';
    }
}

export class HubValidationError extends HubClientError {
    constructor(message: string, details?: Record<string, unknown>) {
        super(message, 'VALIDATION_FAILED', details);
        this.name = 'HubValidationError';
    }
}

export class HubRateLimitError extends HubClientError {
    constructor(message: string = 'Rate limit exceeded') {
        super(message, 'RATE_LIMITED');
        this.name = 'HubRateLimitError';
    }
}

export class HubDuplicateEventError extends HubClientError {
    constructor(message: string = 'Duplicate event detected') {
        super(message, 'DUPLICATE_EVENT');
        this.name = 'HubDuplicateEventError';
    }
}

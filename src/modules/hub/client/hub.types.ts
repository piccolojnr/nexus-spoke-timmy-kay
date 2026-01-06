import { HubErrorCode } from '../contracts/errors.contract';
import { KpiSnapshot } from '../contracts/kpi.contract';
import { LedgerEvent } from '../contracts/ledger.contract';

/**
 * Hub Client Types
 * 
 * Defines the data structures for communicating with the Hub.
 * 
 * ARCHITECTURAL RULES:
 * - This file must not import from 'app/'
 * - This file defines the contract with the Hub.
 */

export interface HubResponse<T> {
    data: T;
    meta?: {
        requestId: string;
        timestamp: string;
        version: string;
    };
}

export interface HubErrorResponse {
    code: HubErrorCode;
    message: string;
    details?: Record<string, unknown>;
}

// Request Shapes
export type KpiSnapshotRequest = KpiSnapshot;
export type LedgerEventRequest = LedgerEvent;

// Re-export contracts for convenience
export * from '../contracts/kpi.contract';
export * from '../contracts/ledger.contract';
export * from '../contracts/errors.contract';
export * from '../contracts/version';

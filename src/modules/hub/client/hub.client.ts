import { hubConfig } from './hub.config';
import db from '@/lib/db';
import {
    HubClientError,
    HubAuthenticationError,
    HubConnectionError,
    HubValidationError,
    HubRateLimitError,
    HubDuplicateEventError
} from './hub.errors';
import {
    HubResponse,
    HubErrorResponse,
    KpiSnapshotRequest,
    LedgerEventRequest,
    KpiSnapshotSchema,
    LedgerEventSchema,
    HubErrorCode
} from './hub.types';

/**
 * Hub Client
 * 
 * Handles communication with the central Hub.
 * 
 * RESPONSIBILITIES:
 * - API key attachment
 * - Typed request handling
 * - Error normalization
 * - Payload validation
 * - Idempotency support
 * 
 * ARCHITECTURAL RULES:
 * - Must not import from 'app/'
 * - Must not contain business logic
 * - Server-runtime only
 */

export class HubClient {
    private readonly baseUrl: string;
    private readonly apiKey: string;
    private readonly contractVersion: string;

    constructor() {
        this.baseUrl = hubConfig.baseUrl;
        this.apiKey = hubConfig.apiKey;
        this.contractVersion = hubConfig.contractVersion;
    }

    /**
     * Generic request handler with error normalization and typing.
     */
    private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
        const url = `${this.baseUrl}${endpoint}`;

        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`,
            'X-Hub-Contract-Version': this.contractVersion,
            ...options.headers,
        };

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), hubConfig.timeoutMs);

            const response = await fetch(url, {
                ...options,
                headers,
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                await this.handleError(response);
            }

            const data = await response.json() as HubResponse<T>;
            return data.data;

        } catch (error) {
            if (error instanceof HubClientError) {
                throw error;
            }
            if (error instanceof Error && error.name === 'AbortError') {
                throw new HubConnectionError('Request timed out');
            }
            throw new HubConnectionError(error instanceof Error ? error.message : 'Unknown network error');
        }
    }

    private async handleError(response: Response): Promise<never> {
        if (response.status === 401 || response.status === 403) {
            throw new HubAuthenticationError();
        }

        if (response.status === 429) {
            throw new HubRateLimitError();
        }

        let errorBody: HubErrorResponse | null = null;
        try {
            errorBody = await response.json();
        } catch {
            // Ignore JSON parse errors for error bodies
        }

        const errorCode = errorBody?.code as HubErrorCode;
        const errorMessage = errorBody?.message || response.statusText;
        const errorDetails = errorBody?.details;

        if (errorCode === 'VALIDATION_FAILED') {
            throw new HubValidationError(errorMessage, errorDetails);
        }

        if (errorCode === 'DUPLICATE_EVENT' || response.status === 409) {
            throw new HubDuplicateEventError(errorMessage);
        }

        if (errorCode === 'HUB_UNAVAILABLE' || response.status >= 500) {
            throw new HubConnectionError(errorMessage);
        }

        throw new HubClientError(
            `Hub request failed: ${errorMessage}`,
            errorCode || 'HUB_REQUEST_FAILED',
            { status: response.status, body: errorBody }
        );
    }

    /**
     * Sends a KPI Snapshot to the Hub.
     * 
     * - Validates payload against KpiSnapshotSchema
     * - Idempotent by (companyId + period) - handled by Hub, but client ensures correct payload
     */
    public async sendKpiSnapshot(payload: KpiSnapshotRequest): Promise<void> {
        // 1. Validate Payload
        const validation = KpiSnapshotSchema.safeParse(payload);
        if (!validation.success) {
            throw new HubValidationError('Invalid KPI Snapshot payload', { errors: validation.error.format() });
        }

        // 2. Check Dry Run
        if (process.env.DRY_RUN === 'true') {
            console.debug('--- [DRY RUN] KPI SNAPSHOT ---');
            console.debug(JSON.stringify(payload, null, 2));
            console.debug('------------------------------');
            return;
        }

        // 3. Send Request
        try {
            await this.request<void>('/kpis/ingest', {
                method: 'POST',
                body: JSON.stringify(payload),
            });
            await this.logAttempt("KPI_SNAPSHOT", payload.period, "SUCCESS");
        } catch (error) {
            await this.logAttempt("KPI_SNAPSHOT", payload.period, "FAILED", { error: error instanceof Error ? error.message : "Unknown error" });
            throw error;
        }
    }

    /**
     * Sends a Ledger Event to the Hub.
     * 
     * - Validates payload against LedgerEventSchema
     * - Idempotent by (companyId + reference) - handled by Hub
     */
    public async sendLedgerEvent(payload: LedgerEventRequest): Promise<void> {
        // 1. Validate Payload
        const validation = LedgerEventSchema.safeParse(payload);
        if (!validation.success) {
            throw new HubValidationError('Invalid Ledger Event payload', { errors: validation.error.format() });
        }

        // 2. Check Dry Run
        if (process.env.DRY_RUN === 'true') {
            console.debug('--- [DRY RUN] LEDGER EVENT ---');
            console.debug(JSON.stringify(payload, null, 2));
            console.debug('------------------------------');
            return;
        }

        // 3. Send Request
        try {
            await this.request<void>('/ledger/events', {
                method: 'POST',
                body: JSON.stringify(payload),
            });
            await this.logAttempt("LEDGER_EVENT", payload.reference, "SUCCESS");
        } catch (error) {
            await this.logAttempt("LEDGER_EVENT", payload.reference, "FAILED", { error: error instanceof Error ? error.message : "Unknown error" });
            throw error;
        }
    }

    private async logAttempt(type: "KPI_SNAPSHOT" | "LEDGER_EVENT", reference: string, status: "SUCCESS" | "FAILED", details?: any) {
        try {
            await db.hubIntegrationLog.create({
                data: {
                    type,
                    reference,
                    status,
                    details: details ? JSON.parse(JSON.stringify(details)) : undefined,
                }
            });
        } catch (e) {
            console.error("Failed to log hub integration attempt", e);
        }
    }
}

export const hubClient = new HubClient();

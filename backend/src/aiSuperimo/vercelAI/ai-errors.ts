import { NonRetriableError } from "inngest";

const QUOTA =
    /credit_balance_exhausted|insufficient_quota|no credits remaining/i;
const REJECTED_KEY = /invalid_api_key|incorrect api key/i;

const QUOTA_MESSAGE =
    "OpenAI credits are exhausted. Add credits, then reprocess the failed mail.";

let quotaExhausted = false;

function errorText(error: unknown): string {
    if (!error || typeof error !== "object") return String(error ?? "");

    const record = error as {
        message?: string;
        responseBody?: string;
        data?: unknown;
        lastError?: unknown;
        errors?: unknown[];
    };
    const parts = [
        record.message ?? "",
        typeof record.responseBody === "string" ? record.responseBody : "",
        record.data ? JSON.stringify(record.data) : "",
    ];
    if (record.lastError) parts.push(errorText(record.lastError));
    if (Array.isArray(record.errors)) {
        parts.push(...record.errors.map((item) => errorText(item)));
    }
    return parts.join("\n");
}

/** Stop later steps in this process from calling OpenAI again after a quota failure. */
export function assertOpenAiQuota(): void {
    if (quotaExhausted) {
        throw new NonRetriableError(QUOTA_MESSAGE);
    }
}

/**
 * Quota and rejected-key failures must not retry. The SDK marks HTTP 429 as
 * retryable, which turns one billing error into a terminal flood.
 */
export function rethrowAiFailure(error: unknown): never {
    const text = errorText(error);
    if (QUOTA.test(text)) {
        quotaExhausted = true;
        throw new NonRetriableError(QUOTA_MESSAGE);
    }
    if (REJECTED_KEY.test(text)) {
        throw new NonRetriableError("OpenAI rejected the API key.");
    }
    throw error;
}

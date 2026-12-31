export declare const OPENAI_COMPAT_BASE_URL = "https://api.aimodelrouter.ai/v1";
export declare const ANTHROPIC_NATIVE_BASE_URL = "https://api.aimodelrouter.ai";

export interface BillingReceipt {
  requestId: string | null;
  requestedModel: string | null;
  servedModel: string | null;
  failover: boolean;
  freshInputTokens: number | null;
  cacheWriteTokens: number | null;
  cacheReadTokens: number | null;
  outputTokens: number | null;
  chargedUsd: number | null;
  cacheSavedUsd: number | null;
  balanceRemainingUsd: number | null;
  routerOverheadMs: number | null;
}

export declare function parseBillingHeaders(
  headers: Headers | Record<string, string | undefined>
): BillingReceipt;

export interface AIModelRouterClientOptions {
  apiKey?: string;
  baseUrl?: string;
  fetch?: typeof globalThis.fetch;
}

export declare class AIModelRouterClient {
  apiKey: string;
  baseUrl: string;
  constructor(options?: AIModelRouterClientOptions);
  listModels(): Promise<{ object: "list"; price_version: string; data: unknown[] }>;
  chatCompletions(payload: Record<string, unknown>): Promise<{ data: Record<string, unknown>; receipt: BillingReceipt }>;
  messages(payload: Record<string, unknown>): Promise<{ data: Record<string, unknown>; receipt: BillingReceipt }>;
  createVideoGeneration(
    payload: Record<string, unknown>,
    options?: { idempotencyKey?: string }
  ): Promise<{ data: Record<string, unknown>; receipt: BillingReceipt }>;
  getVideoGeneration(taskId: string): Promise<Record<string, unknown>>;
  waitForVideoGeneration(
    payload: Record<string, unknown>,
    options?: { idempotencyKey?: string; pollIntervalMs?: number; timeoutMs?: number }
  ): Promise<Record<string, unknown>>;
}

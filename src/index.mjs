export const OPENAI_COMPAT_BASE_URL = "https://api.aimodelrouter.ai/v1";
export const ANTHROPIC_NATIVE_BASE_URL = "https://api.aimodelrouter.ai";

/**
 * Parse deterministic micro-USD & prompt-cache receipt headers emitted by AI Model Router.
 * @param {Headers | Record<string, string | undefined>} headers
 */
export function parseBillingHeaders(headers) {
  const get = (k) => {
    if (!headers) return null;
    if (typeof headers.get === "function") return headers.get(k);
    const lower = k.toLowerCase();
    for (const [hk, hv] of Object.entries(headers)) {
      if (hk.toLowerCase() === lower) return hv ?? null;
    }
    return null;
  };
  const num = (k) => {
    const raw = get(k);
    if (raw === null || raw === "") return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  };
  return {
    requestId: get("x-amr-request-id"),
    requestedModel: get("x-amr-requested-model"),
    servedModel: get("x-amr-served-model"),
    failover: get("x-amr-failover") === "true",
    freshInputTokens: num("x-amr-tokens-fresh-in"),
    cacheWriteTokens: num("x-amr-tokens-cache-write"),
    cacheReadTokens: num("x-amr-tokens-cache-read"),
    outputTokens: num("x-amr-tokens-out"),
    chargedUsd: num("x-amr-charged-usd"),
    cacheSavedUsd: num("x-amr-cache-saved-usd"),
    balanceRemainingUsd: num("x-amr-balance-remaining-usd"),
    routerOverheadMs: num("x-amr-overhead-ms"),
  };
}

export class AIModelRouterClient {
  /**
   * @param {{ apiKey?: string, baseUrl?: string, fetch?: typeof globalThis.fetch }} [options]
   */
  constructor(options = {}) {
    this.apiKey = options.apiKey ?? process.env.AIMODELROUTER_API_KEY ?? "";
    this.baseUrl = (options.baseUrl ?? ANTHROPIC_NATIVE_BASE_URL).replace(/\/+$/, "");
    this.fetchImpl = options.fetch ?? globalThis.fetch;
  }

  /**
   * Fetch the public 20-model catalog & real-time per-1M-token USD rates (no API key required).
   */
  async listModels() {
    const res = await this.fetchImpl(`${this.baseUrl}/v1/models`, {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      throw new Error(`GET /v1/models failed with HTTP ${res.status}`);
    }
    return res.json();
  }

  /**
   * Call OpenAI-compatible POST /v1/chat/completions.
   * @param {Record<string, unknown>} payload
   */
  async chatCompletions(payload) {
    if (!this.apiKey) {
      throw new Error("Missing AI Model Router API key (expected amr_live_...). Claim $0.15 free sandbox credit at https://aimodelrouter.ai/dashboard");
    }
    const res = await this.fetchImpl(`${this.baseUrl}/v1/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const receipt = parseBillingHeaders(res.headers);
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data?.error?.message || `HTTP ${res.status}`);
      err.status = res.status;
      err.receipt = receipt;
      err.body = data;
      throw err;
    }
    return { data, receipt };
  }

  /**
   * Call native Anthropic POST /v1/messages with full cache_control & cache_read_input_tokens passthrough.
   * @param {Record<string, unknown>} payload
   */
  async messages(payload) {
    if (!this.apiKey) {
      throw new Error("Missing AI Model Router API key (expected amr_live_...). Claim $0.15 free sandbox credit at https://aimodelrouter.ai/dashboard");
    }
    const res = await this.fetchImpl(`${this.baseUrl}/v1/messages`, {
      method: "POST",
      headers: {
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const receipt = parseBillingHeaders(res.headers);
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data?.error?.message || `HTTP ${res.status}`);
      err.status = res.status;
      err.receipt = receipt;
      err.body = data;
      throw err;
    }
    return { data, receipt };
  }
}

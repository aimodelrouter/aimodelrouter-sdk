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
      throw new Error("Missing AI Model Router API key (expected amr_live_...). Claim $1.00 free welcome credit at https://aimodelrouter.ai/dashboard?utm_source=sdk");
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
      throw new Error("Missing AI Model Router API key (expected amr_live_...). Claim $1.00 free welcome credit at https://aimodelrouter.ai/dashboard?utm_source=sdk");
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

  /**
   * Submit an async AI video render job (`POST /v1/videos/generations`) across Seedance 2.6/2.5, Kling 4.0/4.5, & Google Veo 3.1 Lite.
   * @param {Record<string, unknown>} payload
   * @param {{ idempotencyKey?: string }} [options]
   */
  async createVideoGeneration(payload, options = {}) {
    if (!this.apiKey) {
      throw new Error("Missing AI Model Router API key (expected amr_live_...). Claim $1.00 free welcome credit at https://aimodelrouter.ai/dashboard?utm_source=sdk");
    }
    const headers = {
      Authorization: `Bearer ${this.apiKey}`,
      "Content-Type": "application/json",
    };
    if (options.idempotencyKey) {
      headers["Idempotency-Key"] = String(options.idempotencyKey);
    }
    const res = await this.fetchImpl(`${this.baseUrl}/v1/videos/generations`, {
      method: "POST",
      headers,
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
   * Poll an async video render task (`GET /v1/videos/generations/{taskId}`).
   * @param {string} taskId
   */
  async getVideoGeneration(taskId) {
    if (!this.apiKey) {
      throw new Error("Missing AI Model Router API key (expected amr_live_...). Claim $1.00 free welcome credit at https://aimodelrouter.ai/dashboard?utm_source=sdk");
    }
    const res = await this.fetchImpl(
      `${this.baseUrl}/v1/videos/generations/${encodeURIComponent(taskId)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          Accept: "application/json",
        },
      }
    );
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data?.error?.message || `HTTP ${res.status}`);
      err.status = res.status;
      err.body = data;
      throw err;
    }
    return data;
  }

  /**
   * Submit a video generation task and poll until it reaches a terminal state (`succeeded` or `failed`).
   * @param {Record<string, unknown>} payload
   * @param {{ idempotencyKey?: string, pollIntervalMs?: number, timeoutMs?: number }} [options]
   */
  async waitForVideoGeneration(payload, options = {}) {
    const pollIntervalMs = options.pollIntervalMs ?? 5000;
    const timeoutMs = options.timeoutMs ?? 45 * 60 * 1000;
    const { data: initial } = await this.createVideoGeneration(payload, {
      idempotencyKey: options.idempotencyKey,
    });
    let current = initial;
    const started = Date.now();
    while (
      current &&
      (current.status === "queued" ||
        current.status === "processing" ||
        current.status === "submitting")
    ) {
      if (Date.now() - started > timeoutMs) {
        throw new Error(`Video task ${current.task_id} timed out after ${timeoutMs}ms`);
      }
      await new Promise((r) => setTimeout(r, pollIntervalMs));
      current = await this.getVideoGeneration(current.task_id);
    }
    if (!current || current.status !== "succeeded") {
      const msg =
        current?.error?.message ||
        `Video task ${current?.task_id ?? ""} ended with status '${current?.status ?? "unknown"}' ($0.00 charged).`;
      const err = new Error(msg);
      err.body = current;
      throw err;
    }
    return current;
  }
}

import test from "node:test";
import assert from "node:assert/strict";
import {
  AIModelRouterClient,
  ANTHROPIC_NATIVE_BASE_URL,
  OPENAI_COMPAT_BASE_URL,
  parseBillingHeaders,
} from "../src/index.mjs";

test("parseBillingHeaders extracts micro-USD and cache-read telemetry", () => {
  const receipt = parseBillingHeaders({
    "x-amr-request-id": "req_amr_123",
    "x-amr-requested-model": "anthropic/claude-sonnet-4.5",
    "x-amr-served-model": "anthropic/claude-sonnet-4.5",
    "x-amr-failover": "false",
    "x-amr-tokens-fresh-in": "120",
    "x-amr-tokens-cache-read": "42000",
    "x-amr-tokens-out": "310",
    "x-amr-charged-usd": "0.017610",
    "x-amr-cache-saved-usd": "0.113400",
  });
  assert.equal(receipt.requestId, "req_amr_123");
  assert.equal(receipt.cacheReadTokens, 42000);
  assert.equal(receipt.chargedUsd, 0.01761);
  assert.equal(receipt.cacheSavedUsd, 0.1134);
  assert.equal(OPENAI_COMPAT_BASE_URL, "https://api.aimodelrouter.ai/v1");
  assert.equal(ANTHROPIC_NATIVE_BASE_URL, "https://api.aimodelrouter.ai");
});

test("AIModelRouterClient calls /v1/chat/completions and returns receipt", async () => {
  const client = new AIModelRouterClient({
    apiKey: "amr_live_unit_test_placeholder",
    fetch: async (url, init) => {
      assert.equal(url, "https://api.aimodelrouter.ai/v1/chat/completions");
      assert.equal(init.headers.Authorization, "Bearer amr_live_unit_test_placeholder");
      return new Response(
        JSON.stringify({ id: "chatcmpl_1", choices: [{ message: { content: "PONG" } }] }),
        {
          status: 200,
          headers: {
            "content-type": "application/json",
            "x-amr-request-id": "req_amr_unit",
            "x-amr-charged-usd": "0.000012",
          },
        }
      );
    },
  });
  const { data, receipt } = await client.chatCompletions({
    model: "openai/gpt-oss-120b",
    messages: [{ role: "user", content: "Ping" }],
  });
  assert.equal(data.choices[0].message.content, "PONG");
  assert.equal(receipt.chargedUsd, 0.000012);
});

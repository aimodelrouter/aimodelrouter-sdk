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

test("AIModelRouterClient.waitForVideoGeneration submits with Idempotency-Key and polls to succeeded", async () => {
  let calls = 0;
  const client = new AIModelRouterClient({
    apiKey: "amr_live_unit_test_video",
    fetch: async (url, init) => {
      calls += 1;
      if (calls === 1) {
        assert.equal(url, "https://api.aimodelrouter.ai/v1/videos/generations");
        assert.equal(init.headers["Idempotency-Key"], "idem-vid-01");
        return new Response(
          JSON.stringify({ task_id: "vid_amr_sdk_1", status: "queued", progress: 10 }),
          { status: 202, headers: { "content-type": "application/json" } }
        );
      }
      assert.equal(url, "https://api.aimodelrouter.ai/v1/videos/generations/vid_amr_sdk_1");
      return new Response(
        JSON.stringify({
          task_id: "vid_amr_sdk_1",
          status: "succeeded",
          charged_usd: 0.175,
          video_url: "https://cdn.aimodelrouter.ai/v1/videos/files/vid_amr_sdk_1.mp4",
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    },
  });
  const clip = await client.waitForVideoGeneration(
    { model: "kuaishou/kling-4.0-flash", prompt: "Rainy neon alley", seconds: 5 },
    { idempotencyKey: "idem-vid-01", pollIntervalMs: 5 }
  );
  assert.equal(clip.status, "succeeded");
  assert.equal(clip.charged_usd, 0.175);
  assert.equal(calls, 2);
});

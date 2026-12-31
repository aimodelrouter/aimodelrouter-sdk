# AI Model Router — Official SDK & CLI Config Templates (`@aimodelrouter/sdk`)

[![Website](https://img.shields.io/badge/Website-aimodelrouter.ai-0071e3)](https://aimodelrouter.ai)
[![Docs](https://img.shields.io/badge/Docs-5--Min%20Quickstart-111827)](https://aimodelrouter.ai/docs)
[![Free Trial](https://img.shields.io/badge/Free%20Credit-%241.00%20No%20Card-059669)](https://aimodelrouter.ai/free-models)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

**AI Model Router** (`https://aimodelrouter.ai`) is a unified AI Video & Model Routing API gateway offering **13 verified production video generation models** (**ByteDance Seedance 2.6 / 2.5**, **Kuaishou Kling 4.0 Flash `$0.035/s` & 4.5 Preview**, and **Google Veo 3.1 Lite `$0.22/8s`**) at **60%–89% below prevailing cloud API rates**, alongside OpenAI-compatible and Anthropic-native wire endpoints.

### Install as an AI Coding Agent Skill (`SKILL.md`)

```bash
npx skills add aimodelrouter/aimodelrouter-sdk
```

### ComfyUI Custom Nodes

Using ComfyUI? Install **[ComfyUI-AIModelRouter](https://github.com/aimodelrouter/ComfyUI-AIModelRouter)** (zero extra `pip` dependencies, includes 3 drag-and-drop T2V / I2V / 2-Keyframe `.json` workflows).

---

## 60-Second Async Video Quickstart (`POST /v1/videos/generations`)

Claim a free `amr_live_...` API key with **$1.00 welcome credit** (no card required) at **[aimodelrouter.ai/dashboard](https://aimodelrouter.ai/dashboard?utm_source=sdk)**:

```javascript
import { AIModelRouterClient } from "@aimodelrouter/sdk";

const router = new AIModelRouterClient({
  apiKey: process.env.AIMODELROUTER_API_KEY,
});

const clip = await router.waitForVideoGeneration(
  {
    model: "kuaishou/kling-4.0-flash", // $0.175 for 5s 720p + stereo audio (covered by $1.00 free credit)
    prompt: "Neon Tokyo street market in light rain, sizzling wok fire and rain Foley audio",
    seconds: 5,
    aspect_ratio: "16:9",
  },
  { idempotencyKey: "demo-shot-01", pollIntervalMs: 5000 }
);

console.log("Signed 1h MP4:", clip.video_url, "Charged USD:", clip.charged_usd);
```

- **Zero SDK Lock-In**: Works directly with the official `openai` and `@anthropic-ai/sdk` packages, **Claude Code CLI**, **OpenCode**, **Kilo Code**, **Codex CLI**, **OpenClaw**, **Cursor**, **Cline**, and **LiteLLM**—or use this zero-dependency helper client to inspect `x-amr-*` micro-USD & prompt-cache receipt headers.
- **Up to 90% Prompt-Cache Passthrough**: Sticky upstream session routing preserves `cache_control` and `cache_read_input_tokens` across multi-turn agentic coding loops (`$0.30/1M` cached reads vs `$3.00/1M` uncached on `anthropic/claude-sonnet-4.5`).
- **`$0.00` Charged on Pre-Stream Upstream `5xx` Errors**: Auditable via `x-amr-charged-usd` on every response.
- **Start Free (`$0` Card Required)**: Mint an `amr_live_...` key with **$0.15 free sandbox credit** at [aimodelrouter.ai/free-models](https://aimodelrouter.ai/free-models), then unlock all 20 frontier models from **$5** (Cards or 0%-fee USDC/USDT) on the exact same key.

---

## Base URLs

| Wire Protocol | Base URL | Primary Endpoints |
| :--- | :--- | :--- |
| **OpenAI Compatible** | `https://api.aimodelrouter.ai/v1` | `POST /chat/completions`, `POST /audio/transcriptions`, `GET /models` |
| **Anthropic Native & Claude Code** | `https://api.aimodelrouter.ai` *(omit `/v1`)* | `POST /v1/messages` |
| **Zero-Auth Docs & Pricing MCP** | `https://api.aimodelrouter.ai/mcp` | Streamable HTTP JSON-RPC 2.0 ([aimodelrouter-mcp](https://github.com/aimodelrouter/aimodelrouter-mcp)) |

---

## 60-Second Drop-In Quickstart

### 1. Claude Code CLI (Native `/v1/messages` + 90% Prompt Cache)

```bash
# Omit trailing /v1 — Claude Code appends /v1/messages automatically
export ANTHROPIC_BASE_URL="https://api.aimodelrouter.ai"
export ANTHROPIC_AUTH_TOKEN="amr_live_YOUR_API_KEY"
export ANTHROPIC_MODEL="anthropic/claude-sonnet-4.5"
export ANTHROPIC_DEFAULT_HAIKU_MODEL="anthropic/claude-haiku-4.5"

claude
```

### 2. Official OpenAI Python / TypeScript SDK

```python
from openai import OpenAI

client = OpenAI(
    base_url="https://api.aimodelrouter.ai/v1",
    api_key="amr_live_YOUR_API_KEY",
)

resp = client.chat.completions.create(
    model="openai/gpt-oss-120b",  # Free trial model (or "anthropic/claude-sonnet-4.5" on $5+ prepaid)
    messages=[{"role": "user", "content": "Summarize HTTP/2 multiplexing in 3 bullets."}],
)
print(resp.choices[0].message.content)
```

### 3. `@aimodelrouter/sdk` (With Typed Micro-USD Billing Receipts)

```javascript
import { AIModelRouterClient } from "@aimodelrouter/sdk";

const router = new AIModelRouterClient({
  apiKey: process.env.AIMODELROUTER_API_KEY,
});

const { data, receipt } = await router.messages({
  model: "anthropic/claude-sonnet-4.5",
  max_tokens: 1024,
  system: [
    {
      type: "text",
      text: "<SHARED_REPO_CONTEXT>",
      cache_control: { type: "ephemeral" },
    },
  ],
  messages: [{ role: "user", content: "Review retry logic." }],
});

console.log({
  requestId: receipt.requestId,
  cacheReadTokens: receipt.cacheReadTokens,
  chargedUsd: receipt.chargedUsd,
  cacheSavedUsd: receipt.cacheSavedUsd,
});
```

### 4. Whisper Speech-to-Text & Video Subtitles (`$0.0024/min`)

```bash
curl -sS https://api.aimodelrouter.ai/v1/audio/transcriptions \
  -H "Authorization: Bearer $AIMODELROUTER_API_KEY" \
  -F file="@./meeting.mp3" \
  -F model="openai/whisper-large-v3-turbo" \
  -F response_format="srt"
```

---

## Coding Terminal Config Generator

Need ready-to-paste config files for **OpenCode (`opencode.json`)**, **Kilo Code (`kilo.jsonc`)**, **Codex CLI (`config.toml`)**, or **OpenClaw (`openclaw.json`)**?
- See [`examples/opencode.json`](./examples/opencode.json) or generate customized configs interactively at **[aimodelrouter.ai/free-models](https://aimodelrouter.ai/free-models)**.

---

## Links & Support

- **Live Model Directory & Per-1M Rates**: [https://aimodelrouter.ai/models](https://aimodelrouter.ai/models)
- **Token & Prompt-Cache Cost Calculator**: [https://aimodelrouter.ai/tools/llm-token-cost-calculator](https://aimodelrouter.ai/tools/llm-token-cost-calculator)
- **Claude Pro/Max vs PAYG Breakeven Calculator**: [https://aimodelrouter.ai/tools/claude-pro-max-vs-payg-api-cost-calculator](https://aimodelrouter.ai/tools/claude-pro-max-vs-payg-api-cost-calculator)
- **OpenAPI 3.1.0 Specification**: [https://aimodelrouter.ai/openapi.json](https://aimodelrouter.ai/openapi.json)
- **Support**: `support@aimodelrouter.ai`

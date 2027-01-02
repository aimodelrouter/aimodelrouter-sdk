# AI Model Router — Official SDK & Drop-In Media Gateway Client (`@aimodelrouter/sdk`)

[![Website](https://img.shields.io/badge/Website-aimodelrouter.ai-0071e3)](https://aimodelrouter.ai)
[![Free Preview](https://img.shields.io/badge/Trial-1%20Web%20%2B%205%20Free%20API%20Calls%20%E2%86%92%20%249%20PAYG-059669)](https://aimodelrouter.ai/free-models)
[![Failed Render SLA](https://img.shields.io/badge/Failed%20Renders-%240.00%20Charged%20(%3C1s%20Refund)-111827)](https://aimodelrouter.ai/status)
[![ComfyUI Registry](https://img.shields.io/badge/ComfyUI-comfyui--aimodelrouter-7c3aed)](https://registry.comfy.org/nodes/comfyui-aimodelrouter)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

**AI Model Router** (`https://aimodelrouter.ai`) is a unified AI Video & Image Generation API gateway providing **31 verified live production SKUs** (`22` native-audio video SKUs + `9` C2PA / 4K `32-bit RGBA` & multi-reference image SKUs) at **up to 45%–90% below official & Fal.ai public list pricing** (`Competitor public list prices verified 2027-01-02`), with one unified `amr_live_...` API key, zero-rewrite `/v1/compat/fal/*` compatibility, and `<1s` automatic `$0.00` credit release on any failed or timed-out render.

- **1 Free Web Studio Preview + 5 Free External API Code Test Calls (No Card) → `$9` Card / `$5` USDC PAYG (Valid 12 Months)**: Claim your key and run 5 free external API calls from your own code at **[aimodelrouter.ai/dashboard](https://aimodelrouter.ai/dashboard?utm_source=sdk)**, unlock production limits (`120 RPM`) with a one-time `$5.00` developer unlock, or top up `$9` Card / `$5` USDC PAYG.
- **1-Line `FAL_QUEUE_URL` Migration Starter**: **[github.com/aimodelrouter/fal-to-aimodelrouter-migration](https://github.com/aimodelrouter/fal-to-aimodelrouter-migration)** (TypeScript & zero-dependency Python).
- **Raw Uncompressed C2PA & Stereo Audio Verification Samples**:
  - `google/nano-banana-3` 4K 32-bit RGBA PNG (`caBX` C2PA intact): [`https://aimodelrouter.ai/samples/raw-nano-banana-3-4k-rgba-c2pa.png`](https://aimodelrouter.ai/samples/raw-nano-banana-3-4k-rgba-c2pa.png)
  - `kuaishou/kling-4.0-flash` 720p Stereo Audio MP4: [`https://aimodelrouter.ai/samples/raw-kling-4-0-flash-48khz-audio-5s.mp4`](https://aimodelrouter.ai/samples/raw-kling-4-0-flash-48khz-audio-5s.mp4)
- **Mount in Claude Code / Cursor / Cline (`$0` Keyless MCP)**:
  ```bash
  claude mcp add --transport http aimodelrouter https://mcp.aimodelrouter.ai/v1/mcp
  ```
- **Official ComfyUI Registry Node**: Install **[comfyui-aimodelrouter](https://registry.comfy.org/nodes/comfyui-aimodelrouter)** (`comfy node registry-install comfyui-aimodelrouter`) or grab 3 ready-to-run `.json` workflows from **[github.com/aimodelrouter/ComfyUI-AIModelRouter](https://github.com/aimodelrouter/ComfyUI-AIModelRouter)**.

---

## Live Production Highlights (`31` Live SKUs — Competitor Public List Prices Verified `2027-01-02` · Full Matrix at [`/leaderboard.md`](https://aimodelrouter.ai/leaderboard.md))

| Model Family (`status === "live"`) | PAYG Early-Bird Rate (→ Mar 1, 2027 UTC) | Key Capabilities | Savings vs. Fal.ai / Official |
| :--- | :--- | :--- | ---: |
| **`x-ai/grok-imagine-video-1.5`** (`& -1080p`) | **`$0.069 / sec`** (720p) · **`$0.109 / sec`** (True 1080p) | `5s–10s` native stereo audio + SpaceXSI C2PA, `T2V` & 1-frame `I2V` | **-51% to -56%** vs xAI `$0.14–$0.25/s` |
| **`kuaishou/kling-4.0-flash`** | **`$0.035 / sec`** (`$0.175 / 5s` 720p) | Native stereo audio, `T2V` & `1–2` keyframes (`5s, 10s`) | **-63%** vs Fal.ai `$0.094/s` |
| **`kuaishou/kling-4.5-preview`** (`& -1080p`) | **`$0.039 / sec`** (480p) · **`$0.179 / sec`** (True 1080p) | `4s–45s` continuous HD + stereo audio, `6` aspect ratios incl. `21:9` | **-27% to -41%** vs Fal.ai |
| **`bytedance/seedance-2.6`** (7 SKUs) | **`$0.059/s`** (batch) · **`$0.079/s`** (flash) · **`$0.139/s`** (cinema) · **`$5.99 / 30s 1080p`** | Lip-sync & Foley stereo audio, `5s–30s`, `720p` & `True 1080p` | **-61% to -83%** vs Fal.ai |
| **`google/veo-3.1-lite`** (`& -1080p`) | **`$0.22 / 8s`** (720p) · **`$0.34 / 8s`** (True 1080p) | `48kHz` native audio + C2PA provenance, `0–2` keyframes `$0` extra | **-45% to -47%** vs Fal.ai |
| **`minimax/hailuo-h3`** (`480p` / `768p` / `1080p`) | **`$0.015 / sec`** · **`$0.025 / sec`** · **`$0.039 / sec`** | `4s–15s` `32kHz` stereo audio, `1–2` keyframes `$0` extra | **-50% to -51%** |
| **`meta/muse-video-2.0`** | **`$0.035 / sec`** (`720p`, `4s–30s`) | `48kHz` native audio, `T2V` & 1-frame `I2V` `$0` extra | **-56.3%** vs `$0.080/s` |
| **`alibaba/happywan`** (`& -1080p`) | **`$0.075 / sec`** (720p) · **`$0.139 / sec`** (True 1080p) | `5s–30s` integer durations, `T2V` & 1-frame `I2V` `$0` extra | **-25% to -30.5%** vs official |
| **`sand-ai/magi-2.5-1080p`** | **`$0.75` (`4–10s`) + `$0.025/s`** (`30s = $1.25`) | `True 1080p` `25fps` + stereo audio, `1–2` keyframes `$0` extra | — |
| **`google/nano-banana-3`** | **`$0.019` (1K) · `$0.025` (2K) · `$0.039` (4K)** | Native 32-bit transparent `RGBA` PNG + intact `caBX` C2PA, **1–4 refs `$0` extra** | **-52% to -71%** vs Fal.ai |
| **`openai/gpt-image-2.6`** (`& -sunburst`) | **`$0.009` (1K) · `$0.027` / `$0.039` (2K)** | `T2I` + multi-ref `I2I` + 32-bit transparent `RGBA` | **-45% to -74%** |
| **`bytedance/seedream-5.5`** | **`$0.020` (1K) · `$0.035` (2K) · `$0.045` (3K `2880²`)** | High-resolution `T2I` & `I2I` up to `3840×2160` (`8.29 MP`) | **-33% to -54%** vs Fal.ai |
| **`meta/muse-image-2.0`** | **`$0.0074` (1K) · `$0.0079` (2K `2752×1536`)** | Ultra-low-cost `image/webp` `T2I` & 1-ref `I2I` (`$0` surcharge) | **-21% to -26%** |
| **`black-forest-labs/flux-3-image`** | **`$0.019` (1K) · `$0.039` (2K) · `$0.059` (4K)** | Lossless PNG + BFL C2PA, `T2I` & 1–2 ref `I2I` (`$0` extra) | **-60% to -90%** vs BFL `$0.048–$0.607` |
| **`black-forest-labs/flux-2-pro`** | **`$0.018` (1K) · `$0.029` (2K)** | JPEG + BFL C2PA, `T2I` & 1–2 ref `I2I` (`$0` extra) | **-36% to -61%** vs BFL `$0.030–$0.075` |
| **`black-forest-labs/flux-1.1-pro-ultra`** | **`$0.024` (2K `~4.2MP`)** | High-density `2K` JPEG + BFL C2PA (`T2I`) | **-60%** vs BFL `$0.060` |
| **`x-ai/grok-imagine-image-2.0`** | **`$0.026` (1K) · `$0.039` (2K `2816×1584`)** | `1K` JPEG / `2K` Lossless PNG + SpaceXSI C2PA, 1-ref `I2I` | **-35%** vs xAI `$0.040–$0.060` |

---

## 60-Second Quickstart

### 1. Async Native-Audio Video Generation (`@aimodelrouter/sdk`)

```javascript
import { AIModelRouterClient } from "@aimodelrouter/sdk";

const router = new AIModelRouterClient({
  apiKey: process.env.AIMODELROUTER_API_KEY, // amr_live_...
});

const clip = await router.waitForVideoGeneration(
  {
    model: "kuaishou/kling-4.0-flash", // $0.175 for 5s 720p + stereo audio
    prompt: "Neon Tokyo street market in light rain, sizzling wok fire and rain Foley audio",
    seconds: 5,
    aspect_ratio: "16:9",
  },
  { idempotencyKey: "shot-01", pollIntervalMs: 5000 }
);

console.log({
  videoUrl: clip.video_url,
  chargedUsd: clip.charged_usd,
  elapsedSec: clip.elapsed_seconds,
});
```

### 2. Zero-Rewrite `@fal-ai/client` Drop-In Migration (`/v1/compat/fal/*`)

```typescript
import { createFalClient } from "@fal-ai/client";

// Works in both Node.js servers and browsers (string proxyUrl is browser-only in @fal-ai/client)
const fal = createFalClient({
  credentials: process.env.AIMODELROUTER_API_KEY,
  requestMiddleware: async (req) => ({
    ...req,
    url: "https://api.aimodelrouter.ai/v1/compat/fal/proxy",
    headers: { ...req.headers, "x-fal-target-url": req.url },
  }),
});

const result = await fal.subscribe("fal-ai/veo3.1/lite/text-to-video", {
  input: {
    prompt: "Aerial coastal cliff sunrise with ocean surf audio, crisp 720p cinema lens",
    aspect_ratio: "16:9",
  },
});
```

### 3. 32-Bit Transparent `RGBA` Image Generation & Multi-Reference Editing

```bash
# Generate a 2K 32-bit transparent RGBA cutout ($0.025, 58% below Fal.ai ~$0.0593)
curl -sS https://api.aimodelrouter.ai/v1/images/generations \
  -H "Authorization: Bearer $AIMODELROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "google/nano-banana-3",
    "prompt": "Brushed titanium mechanical keyboard floating at isometric 30-degree angle, studio key light",
    "resolution": "2K",
    "aspect_ratio": "1:1",
    "background": "transparent"
  }'
```

### 4. Pre-Flight CLI Balance & Spend-Cap Check (`GET /v1/balance`)

Check `effective_spendable_usd` before launching automated multi-clip rendering scripts (`GET /v1/credits` is also supported as an alias):

```bash
curl -sS https://api.aimodelrouter.ai/v1/balance \
  -H "Authorization: Bearer $AIMODELROUTER_API_KEY"
```

---

## Base Endpoints

| Endpoint | URL | Purpose |
| :--- | :--- | :--- |
| **Video Generation (`Async 202`)** | `POST https://api.aimodelrouter.ai/v1/videos/generations` | Submit & poll (`GET /v1/videos/generations/{task_id}`) with live `estimated_p50_seconds` / `estimated_p95_seconds` / `estimated_remaining_seconds` |
| **Image Generation & Multi-Ref Edits** | `POST https://api.aimodelrouter.ai/v1/images/generations` (`& /edits`) | Sync `200` (`1K`/`2K`) and Async `202` (`3K`/`4K`) across 9 live image models |
| **Fal.ai Queue Compatibility** | `https://api.aimodelrouter.ai/v1/compat/fal` | Zero-rewrite drop-in for `@fal-ai/client` and `FAL_QUEUE_URL` pipelines |
| **Pre-Flight Balance Check** | `GET https://api.aimodelrouter.ai/v1/balance` | Account & key-scoped spendable USD balance (`$0` cost, `no-store`) |
| **Live Models Catalog** | `GET https://api.aimodelrouter.ai/v1/models?status=live` | Real-time machine-readable list of all 31 live video & image SKUs |
| **Keyless Streamable HTTP MCP** | `https://mcp.aimodelrouter.ai/v1/mcp` | Zero-auth model catalog, workload cost calculator & snippet generator ([aimodelrouter-mcp](https://github.com/aimodelrouter/aimodelrouter-mcp)) |

---

## Links & Support

- **Developer Console & Instant Free Studio Preview**: [https://aimodelrouter.ai/dashboard](https://aimodelrouter.ai/dashboard)
- **Live 30-Day Availability & `<1s` `$0.00` Refund SLA**: [https://aimodelrouter.ai/status](https://aimodelrouter.ai/status)
- **Live Model Directory & Pricing**: [https://aimodelrouter.ai/models](https://aimodelrouter.ai/models) · [https://aimodelrouter.ai/pricing](https://aimodelrouter.ai/pricing)
- **Free Browser-Local C2PA & MP4/FFprobe Verifiers**: [https://aimodelrouter.ai/tools](https://aimodelrouter.ai/tools)
- **OpenAPI 3.1.0 Specification**: [https://aimodelrouter.ai/openapi.json](https://aimodelrouter.ai/openapi.json)
- **Support**: `support@aimodelrouter.ai`

---
name: aimodelrouter
description: Generate synchronized native-audio AI videos across 13 live models (ByteDance Seedance 2.6/2.5, Kuaishou Kling 4.0/4.5 from $0.035/s, Google Veo 3.1 Lite from $0.22/8s with 1-2 keyframes) via AI Model Router (aimodelrouter.ai) — includes async /v1/videos/generations, 1-line Fal.ai Queue drop-in compatibility, and cost-safe agent guardrails.
---

# AI Model Router (`aimodelrouter.ai`) — Official AI Agent & Developer Skill

Install via Skills CLI:
```bash
npx skills add aimodelrouter/aimodelrouter-sdk
```

Use this skill whenever generating AI video (Text-to-Video, Image-to-Video, or 2-Frame Start+End Keyframe transitions), migrating expensive `queue.fal.run` pipelines to save **60%–89%**, or inspecting `GET https://api.aimodelrouter.ai/v1/models` live pricing on **AI Model Router** (`https://aimodelrouter.ai`).

---

## 1. Cost-First Agent Guardrails (Mandatory)

1. **Read Secrets from Environment Only**: Read `process.env.AIMODELROUTER_API_KEY` (`os.environ["AIMODELROUTER_API_KEY"]`). Never hardcode or commit `amr_live_...` keys into files. If missing, direct the user to **`https://aimodelrouter.ai/dashboard?utm_source=agent_skill`** to claim a free `$1.00` welcome key (6-digit email OTP, no card required).
2. **Default to Fast Low-Cost Models First**:
   - Unless the user explicitly requests `1080p` or `Seedance 2.6 Cinema`, default to **`kuaishou/kling-4.0-flash`** (`5s` `720p` = **`$0.175`**, `~45–90s`, supports `1–2` keyframes) or **`bytedance/seedance-2.6-flash`** (`5s` `720p` = **`$0.395`**) — both are eligible on the `$1.00` free welcome trial (1 complimentary 5s 720p preview clip before first `$10+` top-up).
3. **State Exact USD Cost & Pass `Idempotency-Key`**:
   - Always print the expected USD cost before submitting a render and attach a deterministic `Idempotency-Key` header so network retries never double-submit or double-bill. Never put video generation inside an unbounded auto-retry loop.

---

## 2. Live Verified Video Models (`POST https://api.aimodelrouter.ai/v1/videos/generations`)

Query `GET https://api.aimodelrouter.ai/v1/models` at runtime for live catalog metadata. All 13 active video models charge **`$0.00`** on failed or timed-out jobs (100% automatic reservation refund):

| Model ID | Resolution & Audio | PAYG Rate | Plan Floor | Durations | Keyframes | `$1` Trial |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `kuaishou/kling-4.0-flash` | 720p + Stereo Audio | `$0.035/s` | `$0.0241/s` | `5, 10s` | `0–2` | **Yes (5s)** |
| `bytedance/seedance-2.6-flash` | 720p Fast + Audio | `$0.079/s` | `$0.054/s` | `5–30s` | `0–1` | **Yes (5s)** |
| `bytedance/seedance-2.5-flash` | 720p Fast + Audio | `$0.079/s` | `$0.054/s` | `5,10,15,30s` | `0–1` | **Yes (5s)** |
| `bytedance/seedance-2.6-flash-batch` | 720p Batch Economy | `$0.059/s` | `$0.041/s` | `5, 10, 15s` | `0–1` | Paid |
| `bytedance/seedance-2.6` | 720p Cinema + Lip-Sync | `$0.139/s` | `$0.096/s` | `5–30s` | `0–1` | Paid |
| `bytedance/seedance-2.5` | 720p + Stereo Audio | `$0.119/s` | `$0.082/s` | `5–30s` | `0–1` | Paid |
| `bytedance/seedance-2.6-flash-1080p` | True 1080p Per-Sec | `$0.149/s` | `$0.103/s` | `5, 10, 15s` | `0–1` | Paid |
| `bytedance/seedance-2.6-1080p-short` | True 1080p Flat | `$3.99/clip` | `$2.75/clip` | `5, 10, 15s` | `0–1` | Paid |
| `bytedance/seedance-2.6-1080p-long` | True 1080p Flat | `$5.99/clip` | `$4.13/clip` | `20, 25, 30s` | `0–1` | Paid |
| `google/veo-3.1-lite` | 720p 8s (Audio/Silent) | `$0.22/8s` | `$0.152/8s` | `8s` | `0–2` | Paid |
| `google/veo-3.1-lite-1080p` | True 1080p 8s | `$0.34/8s` | `$0.234/8s` | `8s` | `0–2` | Paid |
| `kuaishou/kling-4.5-preview` | 480p Draft + Audio | `$0.039/s` | `$0.027/s` | `5, 10s` | `0–2` | Paid |
| `kuaishou/kling-4.5-preview-1080p` | True 1080p Long-Take | `$0.179/s` | `$0.123/s` | `5–45s` | `0–2` | Paid |

---

## 3. Copy-Paste Async Video Recipes

### A. Node.js / TypeScript (`@aimodelrouter/sdk` or Native `fetch`)
```javascript
import { AIModelRouterClient } from "@aimodelrouter/sdk";

const client = new AIModelRouterClient({
  apiKey: process.env.AIMODELROUTER_API_KEY,
});

// Submits with Idempotency-Key and polls every 5s until succeeded/failed
const result = await client.waitForVideoGeneration(
  {
    model: "kuaishou/kling-4.0-flash", // $0.175 for 5s (eligible on $1.00 free credit)
    prompt: "Neon Tokyo street market in light rain, sizzling wok fire and rain Foley audio",
    seconds: 5,
    aspect_ratio: "16:9",
    // Optional I2V / 2-Keyframe:
    // image_url: "https://.../start.jpg", // or "data:image/jpeg;base64,..."
    // end_image_url: "https://.../end.jpg",
  },
  { idempotencyKey: "shot-001", pollIntervalMs: 5000 }
);

console.log("Signed 1h MP4 URL:", result.video_url, "Charged USD:", result.charged_usd);
```

### B. Python (`requests` — Zero SDK Required)
```python
import os, time, requests

API_KEY = os.environ["AIMODELROUTER_API_KEY"]
BASE = "https://api.aimodelrouter.ai/v1/videos/generations"
HEADERS = {"Authorization": f"Bearer {API_KEY}", "Idempotency-Key": "py-shot-001"}

job = requests.post(
    BASE,
    headers=HEADERS,
    json={
        "model": "bytedance/seedance-2.6-flash",
        "prompt": "Macro espresso pouring rosetta latte art, rising micro-steam and porcelain cup clink",
        "seconds": 5,
        "aspect_ratio": "16:9",
    },
    timeout=30,
).json()

while job.get("status") in ("queued", "processing"):
    time.sleep(5)
    job = requests.get(f"{BASE}/{job['task_id']}", headers={"Authorization": f"Bearer {API_KEY}"}).json()

print("Status:", job.get("status"), "MP4:", job.get("video_url"), "Charged:", job.get("charged_usd"))
```

### C. 1-Line Fal.ai Queue Drop-In Compatibility (`/v1/compat/fal/*`)
Existing `queue.fal.run` pipelines can keep their exact `IN_QUEUE -> IN_PROGRESS -> COMPLETED` parser and `video.url` extraction by swapping only the Base URL and key (`Authorization: Key amr_live_...` or `Bearer amr_live_...`):
- Submit: `POST https://api.aimodelrouter.ai/v1/compat/fal/fal-ai/bytedance/seedance/v2.6-flash/text-to-video` (or `image-to-video`)
- Status: `GET https://api.aimodelrouter.ai/v1/compat/fal/requests/{request_id}/status`
- Result: `GET https://api.aimodelrouter.ai/v1/compat/fal/requests/{request_id}`

---

## 4. HTTP Error Handling & Zero-Auth MCP Discovery

- **`401 Unauthorized`**: Missing/invalid key → guide user to `https://aimodelrouter.ai/dashboard?utm_source=agent_skill` (`$1.00` free credit).
- **`402 Payment Required`**: `$0.00` charged; trial render used or balance below clip cost → guide user to `https://aimodelrouter.ai/dashboard?mode=payg&amount=10&utm_source=agent_skill#billing` (`$10` 12-month PAYG or `$29/mo` Starter via Card / 0%-fee USDC/USDT).
- **`429 Too Many Requests`**: Honor `Retry-After` header with the **same** `Idempotency-Key`.
- **Zero-Auth Read-Only MCP Server**: `claude mcp add --transport http aimodelrouter-docs https://api.aimodelrouter.ai/mcp`

Docs: `https://aimodelrouter.ai/docs` · OpenAPI 3.1: `https://aimodelrouter.ai/openapi.json` · Support: `support@aimodelrouter.ai`

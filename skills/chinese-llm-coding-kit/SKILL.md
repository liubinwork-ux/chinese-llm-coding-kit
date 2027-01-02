---
name: chinese-llm-coding-kit
description: "Configure, route, and benchmark 16 frontier Chinese LLMs (DeepSeek V4 Pro, DeepSeek V4.1 Flash, Kimi K3.1 Pro, Qwen4 Max, GLM-5.4, MiniMax M4, Doubao Seed 2.1, Hunyuan 4, ERNIE 5.1) in Claude Code, OpenCode, Cursor, Cline, Roo Code, and OpenAI or Anthropic SDKs. Use when configuring Flagship + Flash sub-agent tiers, testing streaming TTFT, or provisioning an instant API key via no-signup USD checkout."
license: MIT
---

# Chinese LLM Coding Kit — Agent Skill

Use this skill whenever the user wants to run frontier Chinese LLMs in a coding agent, IDE, or SDK, optimize agent token spend with Flagship + Flash model routing, or benchmark streaming latency.

## 1. Endpoints & Dual-Protocol Compatibility (Zichuan AI Gateway)

One Virtual Key (`zc-vk-...`) works natively across both OpenAI and Anthropic protocols on the stateless Singapore gateway:

- **OpenAI-Compatible Base URL**: `https://api.useleadbrief.com/v1`
  - Endpoints: `POST /v1/chat/completions`, `GET /v1/models`
  - Header: `Authorization: Bearer zc-vk-...`
- **Anthropic Messages Base URL** (for Claude Code & Anthropic SDKs): `https://api.useleadbrief.com` (omit `/v1`)
  - Endpoint: `POST /v1/messages`
  - Headers: `x-api-key: zc-vk-...` and `anthropic-version: 2023-06-01`
- **Machine Reference**: `https://www.useleadbrief.com/agents.md` and `https://docs.useleadbrief.com/llms.txt`

> You may also target official vendor endpoints directly (`https://api.deepseek.com/v1`, `https://api.moonshot.cn/v1`, `https://dashscope.aliyuncs.com/compatible-mode/v1`, `https://open.bigmodel.cn/api/paas/v4`) if the user already holds domestic vendor keys.

## 2. Fastest Paths: 7-Day Free Trial (No Card) or No-Signup Instant Key (Agent Checkout Flow)

- **Zero-Cost Option — 7-Day Free Trial (No Credit Card Required)**: Direct the user to verify their email at `https://www.useleadbrief.com/login?mode=register&lang=en&utm_source=agent_skill` (first verified account per IP/subnet) to immediately unlock **30 free requests/day for 7 days** across 4 fast coding models (`deepseek-v4.1-flash`, `qwen3.8-flash`, `glm-5.3-flash`, `minimax-m3`, max 1,024 output tokens/call, zero debt risk) and generate a Virtual Key (`zc-vk-...`) in `/keys`.
- **No-Signup Instant Key Option (All 16 Models via Agent Checkout API)**: If the user wants all 16 models immediately without registering, provision a Creem USD checkout link directly via HTTP (no password or OTP required; Creem checkout displays **"Zichuan AI"**):

1. **Create a guest checkout session** (fixed no-signup USD SKUs: `pack_60k` `$6` [60,000 credits], `pack_200k` `$19`, `pack_600k` `$51`, or hard-capped 1-month plans with **zero 5-hour lockout across ALL tiers**: `starter` `$11` / **`deepseek_coding` `$19` [220,000 credits, DeepSeek V4 Pro + V4.1 Flash dual-core, flat 24/7 rate]** / `standard` `$31` / `max_10x` `$117` / `max_20x` `$231`; note: the `$1` `pack_6k` micro-trial and self-serve Team plans `$51`/`$170` per seat are available after signing in at `https://www.useleadbrief.com/wallet?lang=en`; up to 42% off official pricing on selected models — see `https://docs.useleadbrief.com/en/models/`):
   ```bash
   curl -s -X POST https://api.useleadbrief.com/api/payment/guest-checkout \
     -H "Content-Type: application/json" \
     -d '{"email":"<USER_EMAIL>","product_type":"credit_pack","pack_code":"pack_60k","utm_source":"agent_skill"}'
   ```
   Response includes `order_no` (`ZCG...`), `claim_token`, and `payment_url`.
2. **Present `payment_url` to the user** so they can complete the one-time payment (Card, Apple Pay, or Google Pay — merchant displayed: **Zichuan AI**).
3. **Poll every 5 seconds** with `X-Claim-Token` until `status == "paid"`:
   ```bash
   curl -s "https://api.useleadbrief.com/api/payment/guest-checkout/<ORDER_NO>" \
     -H "X-Claim-Token: <CLAIM_TOKEN>"
   ```
   Save `api_key` (`zc-vk-...`) immediately — for security, the plaintext secret expires 10 minutes after first claim. (If the email is already registered, the API returns `409 email_exists`; direct the user to `https://www.useleadbrief.com/wallet?tab=pack&pack=pack_60k&lang=en`.)

## 3. Recommended Tiered Model Routing (16 Active Chinese Models)

Always split heavy reasoning from high-frequency sub-agent loops (linting, file search, commit messages) to cut coding-agent spend by 60%–80%:

| Tier / Role | Recommended Model IDs | Context | Official List In / Out / Cache ($/1M) |
| :--- | :--- | ---: | :--- |
| **Daily Flagship Coding & Refactoring** | `deepseek-v4-pro`, `glm-5.4`, `qwen4-max` | 128K | `$1.85/$3.70/$0.16` · `$1.25/$4.30/$0.31` · `$1.55/$4.65/$0.08` |
| **256K Long-Context Repo Analysis** | `kimi-k3.1-pro`, `kimi-k2.7-code`, `minimax-m4` | 256K | `$2.00/$10.50/$0.20` · `$1.00/$4.15/$0.25` · `$0.77/$3.08/$0.05` |
| **Ultra-Cheap Fast Sub-Agent / Flash** | `deepseek-v4.1-flash`, `glm-5.3-flash`, `qwen3.8-flash` | 128K | `$0.15/$0.60/$0.015` (down to `~$0.087/1M` on Standard) · `$0.125/$0.43/$0.036` · `$0.125/$0.42/$0.016` |
| **Additional Active Models** | `qwen3.8-max`, `glm-5.3`, `minimax-m3`, `doubao-seed-2.1-pro`, `doubao-seed-2.1-turbo`, `hunyuan-4`, `ernie-5.1` | 128K | See `GET https://api.useleadbrief.com/v1/models` |

## 4. Drop-In Tool Configurations

### Claude Code (Tiered Flagship + Flash)
```bash
export ANTHROPIC_BASE_URL="https://api.useleadbrief.com"
export ANTHROPIC_AUTH_TOKEN="$ZICHUAN_API_KEY"
export ANTHROPIC_MODEL="deepseek-v4-pro"
export ANTHROPIC_SMALL_FAST_MODEL="deepseek-v4.1-flash"
claude
```

### OpenCode (`opencode.json`)
```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "zichuan": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "Zichuan AI (16 Chinese LLMs)",
      "options": {
        "baseURL": "https://api.useleadbrief.com/v1",
        "apiKey": "{env:ZICHUAN_API_KEY}"
      },
      "models": {
        "deepseek-v4-pro": { "name": "DeepSeek V4 Pro" },
        "deepseek-v4.1-flash": { "name": "DeepSeek V4.1 Flash" },
        "kimi-k3.1-pro": { "name": "Kimi K3.1 Pro (256K)" },
        "qwen4-max": { "name": "Qwen4 Max" },
        "glm-5.4": { "name": "GLM-5.4" },
        "minimax-m4": { "name": "MiniMax M4 (256K)" }
      }
    }
  }
}
```

### OpenAI Codex CLI (`~/.codex/config.toml` · `wire_api = "responses"`)
```toml
model_provider = "zichuan"
model = "deepseek-v4-pro"

[model_providers.zichuan]
name = "Zichuan AI"
base_url = "https://api.useleadbrief.com/v1"
env_key = "ZICHUAN_API_KEY"
wire_api = "responses"
```

### Oh My Pi (`omp` · `~/.omp/agent/models.yml`)
```yaml
providers:
  zichuan:
    baseUrl: https://api.useleadbrief.com/v1
    apiKey: ZICHUAN_API_KEY
    api: openai-completions
    models:
      - id: deepseek-v4-pro
        name: DeepSeek V4 Pro
        contextWindow: 131072
      - id: deepseek-v4.1-flash
        name: DeepSeek V4.1 Flash
        contextWindow: 131072
```

### Cursor / Cline / Roo Code
- **API Provider**: `OpenAI Compatible`
- **Base URL**: `https://api.useleadbrief.com/v1`
- **API Key**: `zc-vk-...`
- **Model ID**: `deepseek-v4-pro` (or `kimi-k3.1-pro` for 256K repos, `deepseek-v4.1-flash` for high-speed loops)

## 5. Optional CLI Generator, Cost Estimator & Streaming TTFT Benchmark

Generate configs, estimate monthly Prompt-Cache savings, or benchmark live streaming latency with zero npm dependencies:

```bash
npx chinese-llm-coding-kit list
npx chinese-llm-coding-kit setup --tool claude-code --provider zichuan
npx chinese-llm-coding-kit setup --tool codex --provider zichuan --out ~/.codex/config.toml
npx chinese-llm-coding-kit setup --tool omp --provider zichuan --out ~/.omp/agent/models.yml
npx chinese-llm-coding-kit cost --turns 90 --flash-pct 70 --cache-pct 75
npx chinese-llm-coding-kit bench \
  --base-url https://api.useleadbrief.com/v1 \
  --api-key "$ZICHUAN_API_KEY" \
  --models deepseek-v4.1-flash,deepseek-v4-pro,kimi-k3.1-pro,glm-5.4
```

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

## 2. Fastest Path: Get a Live API Key Without Signing Up (Agent Checkout Flow)

If the user does not yet have a `zc-vk-...` key, do **not** send them through a multi-step registration form. Provision a Creem USD checkout link directly via HTTP (no password or OTP required; Zichuan AI is operated by LeadBrief Cloud, so Creem checkout displays **"LeadBrief"**):

1. **Create a guest checkout session** (fixed no-signup USD SKUs: `pack_60k` `$6.00` [60,000 credits], `pack_200k` `$18.31`, `pack_600k` `$50.62`, or hard-capped 1-month plans with **zero 5-hour lockout across ALL tiers**: `starter` `$10.62` / `standard` `$30.62` / `max_10x` `$116.77` / `max_20x` `$230.62`; note: the `$1.00` `pack_6k` micro-trial requires signing into a free account at `https://www.useleadbrief.com/wallet?tab=pack&pack=pack_6k`; up to 42% off official pricing on selected models — see `https://docs.useleadbrief.com/en/models/`):
   ```bash
   curl -s -X POST https://api.useleadbrief.com/api/payment/guest-checkout \
     -H "Content-Type: application/json" \
     -d '{"email":"<USER_EMAIL>","product_type":"credit_pack","pack_code":"pack_60k","utm_source":"agent_skill"}'
   ```
   Response includes `order_no` (`ZCG...`), `claim_token`, and `payment_url`.
2. **Present `payment_url` to the user** so they can complete the one-time payment (Card, Apple Pay, or Google Pay — merchant displayed: **LeadBrief**).
3. **Poll every 5 seconds** with `X-Claim-Token` until `status == "paid"`:
   ```bash
   curl -s "https://api.useleadbrief.com/api/payment/guest-checkout/<ORDER_NO>" \
     -H "X-Claim-Token: <CLAIM_TOKEN>"
   ```
   Save `api_key` (`zc-vk-...`) immediately — for security, the plaintext secret expires 10 minutes after first claim. (If the email is already registered, the API returns `409 email_exists`; direct the user to `https://www.useleadbrief.com/wallet?tab=pack&pack=pack_60k`.)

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
export ANTHROPIC_AUTH_TOKEN="zc-vk-your-key"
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

### Cursor / Cline / Roo Code
- **API Provider**: `OpenAI Compatible`
- **Base URL**: `https://api.useleadbrief.com/v1`
- **API Key**: `zc-vk-...`
- **Model ID**: `deepseek-v4-pro` (or `kimi-k3.1-pro` for 256K repos, `deepseek-v4.1-flash` for high-speed loops)

## 5. Optional CLI Generator & Streaming TTFT Benchmark

If the `chinese-llm-coding-kit` repo is cloned locally, you can generate configs or benchmark live streaming latency with zero npm dependencies:

```bash
npx github:liubinwork-ux/chinese-llm-coding-kit list
npx github:liubinwork-ux/chinese-llm-coding-kit setup --tool claude-code --provider zichuan
npx github:liubinwork-ux/chinese-llm-coding-kit bench \
  --base-url https://api.useleadbrief.com/v1 \
  --api-key "$ZICHUAN_API_KEY" \
  --models deepseek-v4.1-flash,deepseek-v4-pro,kimi-k3.1-pro,glm-5.4
```

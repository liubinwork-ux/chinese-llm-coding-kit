# Chinese LLM Coding Kit

[![CI](https://github.com/liubinwork-ux/chinese-llm-coding-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/liubinwork-ux/chinese-llm-coding-kit/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/chinese-llm-coding-kit?color=4f46e5)](https://www.npmjs.com/package/chinese-llm-coding-kit)
[![npm downloads](https://img.shields.io/npm/dm/chinese-llm-coding-kit?color=059669)](https://www.npmjs.com/package/chinese-llm-coding-kit)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](./package.json)

![Chinese LLM Coding Kit — 1-Command Setup for 16 Chinese LLMs](./assets/github-social-v3.jpg)

> **Zichuan AI (`useleadbrief.com`)** is an OpenAI- (`/v1`, `/v1/responses`) and Anthropic-compatible (`/v1/messages`) API gateway and hard-capped monthly Coding Plan for 16 original Chinese LLMs (DeepSeek V4 Pro, DeepSeek V4.1 Flash, Qwen4 Max, GLM-5.4/5.3, Kimi K3.1 Pro, MiniMax M4/M3, Doubao Seed 2.1, Hunyuan 4, ERNIE 5.1).

> **7-Day Free Trial (No Credit Card · 30 Calls/Day · 32K Context / 45 Credits · Full Native Context from $1)** · **Up to 42% Off Official API Pricing** · **Zero 5-Hour Lockout across ALL Monthly & Team Plans** (`$11/mo` Starter, **`$19/mo` DeepSeek Coding**, `$31/mo` Standard to `$231/mo` Max 20x & `$51/$170` Team seats).

> Zero-dependency CLI, ready-to-use config templates, terminal cost estimator, and streaming TTFT benchmark for running **16 top Chinese LLMs** (`DeepSeek V4.1 Flash`, `DeepSeek V4 Pro`, `Kimi K3.1 Pro`, `Qwen4 Max`, `GLM-5.4`, `GLM-5.3`, `MiniMax M4`, `Doubao Seed 2.1 Pro`, `Hunyuan 4`, `ERNIE 5.1`) inside **Claude Code**, **OpenAI Codex CLI (`wire_api = "responses"`)**, **Oh My Pi (`omp`)**, **OpenCode**, **Grok Build (Cursor)**, **Cline**, **Roo Code**, **OpenClaw**, **TRAE**, and **Aider**.

**Get a free key in 60 seconds (no card):** [Start 7-Day Free Trial on Zichuan AI →](https://www.useleadbrief.com/login?mode=register&lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_starter) — or use any official vendor key (`DeepSeek`, `Moonshot`, `DashScope`, `Zhipu`, custom OpenAI/Anthropic gateway), [$6 no-signup instant key](https://www.useleadbrief.com/wallet?tab=pack&pack=pack_60k&lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_starter), or [$19/mo DeepSeek Coding Plan](https://www.useleadbrief.com/wallet?plan=deepseek_coding&lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_starter). See the [2026 Coding Agent Cost Benchmark](https://docs.useleadbrief.com/en/benchmarks/coding-agents-2026) and [`llms-full.txt`](https://docs.useleadbrief.com/llms-full.txt).

---

![Cut Claude Code Bills With 2 Env Vars](assets/claude-code-2-env-vars.png)

![2027 4-Tier Chinese LLM Routing Map](assets/routing-map-2027.png)

**Companion MCP Server (`npx -y chinese-llm-coding-mcp`):** [`liubinwork-ux/chinese-llm-coding-mcp`](https://github.com/liubinwork-ux/chinese-llm-coding-mcp) · Listed on [mcpservers.org](https://mcpservers.org/servers/liubinwork-ux/chinese-llm-coding-mcp), [Glama](https://glama.ai/mcp/servers/liubinwork-ux/chinese-llm-coding-mcp), and [TensorBlock MCP Index](https://www.tensorblock.co/mcp/servers/github-liubinwork-ux-chinese-llm-coding-mcp-d459a947).

## Install as an AI Agent Skill (1 Command)

Use this repo directly inside **Claude Code**, **Codex CLI**, **Oh My Pi (`omp`)**, **OpenCode**, **Cursor**, **Cline**, or any agent supporting the open `SKILL.md` specification:

```bash
npx skills add liubinwork-ux/chinese-llm-coding-kit
```

Once installed, your coding agent automatically knows how to pick the optimal **Flagship + Flash** Chinese model pair, wire up `/v1`, `/v1/responses`, or `/v1/messages` configs, estimate prompt-cache savings, benchmark live TTFT, and provision a live `zc-vk-...` key via the no-signup guest checkout API.

---

## Why This Kit?

Overseas developers running coding agents hit three recurring headaches when trying frontier Chinese models:

1. **Fragmented configs** across Claude Code (Anthropic `/v1/messages`), Codex CLI (`~/.codex/config.toml` with `wire_api = "responses"`), Oh My Pi (`~/.omp/agent/models.yml`), OpenCode (`opencode.json`), Cursor, and Cline.
2. **Account & billing fragmentation** (managing 6–8 separate vendor balances, SDK keys, and incompatible billing portals).
3. **Runaway agent costs** when heavy flagship models are used for repetitive lint fixes, git commits, and repo grep instead of splitting traffic into **Flagship + Flash** tiers.

This lightweight, MIT-licensed toolkit (Node 18+, **0 npm dependencies**) lets you:
- Generate clean configs for **Claude Code**, **Codex CLI**, **Oh My Pi (`omp`)**, **OpenCode**, **Cursor**, and **Cline** in one command.
- Estimate monthly coding-agent costs & Prompt Cache savings right in your terminal (`npx chinese-llm-coding-kit cost`).
- Split heavy vs. fast sub-agent tasks (e.g., `deepseek-v4-pro` / `kimi-k3.1-pro` / `qwen4-max` + `deepseek-v4.1-flash`).
- Benchmark live **TTFT (Time-To-First-Token)** and **output tokens/sec** against any OpenAI-compatible `/v1` endpoint.

---

## Quick Start (Zero-Clone via `npx`)

```bash
# 1. View all 16 models with official list prices & recommended roles
npx chinese-llm-coding-kit list

# 2. Estimate your monthly coding-agent savings (Flagship + Flash + Prompt Cache)
npx chinese-llm-coding-kit cost --turns 90 --flash-pct 70 --cache-pct 75

# 3. Generate Claude Code env config (Anthropic /v1/messages protocol compatible)
npx chinese-llm-coding-kit setup --tool claude-code --provider zichuan --out claude-code.env.sh

# 4. Generate OpenAI Codex CLI config (~/.codex/config.toml with wire_api = "responses")
npx chinese-llm-coding-kit setup --tool codex --provider zichuan --out ~/.codex/config.toml

# 5. Generate Oh My Pi (omp) custom provider config (~/.omp/agent/models.yml)
npx chinese-llm-coding-kit setup --tool omp --provider zichuan --out ~/.omp/agent/models.yml

# 6. Generate OpenCode config (all 16 models wired up)
npx chinese-llm-coding-kit setup --tool opencode --provider zichuan --out opencode.json

# 7. Or use an official vendor endpoint directly (deepseek, moonshot, dashscope, zhipu, custom)
npx chinese-llm-coding-kit setup --tool cursor --provider deepseek
npx chinese-llm-coding-kit setup --tool cline --provider custom --base-url https://your-gateway.example/v1 --model glm-5.4

# 8. Benchmark TTFT & throughput across models on your own endpoint
npx chinese-llm-coding-kit bench \
  --base-url https://api.useleadbrief.com/v1 \
  --api-key "$ZICHUAN_API_KEY" \
  --models deepseek-v4.1-flash,deepseek-v4-pro,kimi-k3.1-pro,glm-5.4
```

---

## Supported Coding Tools

### 1. Claude Code (Anthropic `/v1/messages` Compatible)

```bash
export ZICHUAN_API_KEY="$ZICHUAN_API_KEY"
source templates/claude-code.env.sh
claude
```

Or generate for any provider:
```bash
node bin/cli.mjs setup --tool claude-code --provider zichuan
```

> **Note:** Zichuan AI provides Anthropic `/v1/messages` and OpenAI `/v1` + `/v1/responses` **protocol compatibility** routed exclusively to 16 compliant Chinese LLMs (it does not resell overseas closed-source models).

### 2. OpenAI Codex CLI (`~/.codex/config.toml` · `wire_api = "responses"`)

```bash
node bin/cli.mjs setup --tool codex --provider zichuan --out ~/.codex/config.toml
export ZICHUAN_API_KEY="$ZICHUAN_API_KEY"
codex
```

### 3. Oh My Pi (`omp` · `~/.omp/agent/models.yml`)

```bash
node bin/cli.mjs setup --tool omp --provider zichuan --out ~/.omp/agent/models.yml
export ZICHUAN_API_KEY="$ZICHUAN_API_KEY"
omp --model zichuan/deepseek-v4.1-flash
```

### 4. OpenCode (`opencode.json`)

```bash
node bin/cli.mjs setup --tool opencode --provider zichuan --out opencode.json
export ZICHUAN_API_KEY="$ZICHUAN_API_KEY"
opencode
```

### 4. Cursor & Cline

```bash
node bin/cli.mjs setup --tool cursor --provider zichuan
node bin/cli.mjs setup --tool cline --provider zichuan
```

### 5. Python / OpenAI SDK

See [`templates/openai_quickstart.py`](./templates/openai_quickstart.py) for a 20-line Flagship + Flash routing example.

---

## 16 Active Chinese LLMs Reference (2026)

| Model ID | Vendor | Context | Official List In / Out / Cache ($/1M) | Recommended Coding Role |
| :--- | :--- | ---: | :--- | :--- |
| `deepseek-v4.1-flash` | DeepSeek | 128K | `$0.15 / $0.60 / $0.015` | Ultra-cheap sub-agent: lint, commit, grep (down to `$0.087/1M` on Standard plan) |
| `deepseek-v4-pro` | DeepSeek | 128K | `$1.85 / $3.70 / $0.160` | Daily flagship coding with >90% prompt-cache discount |
| `kimi-k3.1-pro` | Moonshot | 256K | `$2.00 / $10.50 / $0.200` | Long-context repository comprehension & multi-file edits |
| `kimi-k2.7-code` | Moonshot | 256K | `$1.00 / $4.15 / $0.250` | Code-specialized patch & agent loops |
| `qwen4-max` | Alibaba Qwen | 128K | `$1.55 / $4.65 / $0.080` | System architecture & heavy multi-module refactoring |
| `qwen3.8-max` | Alibaba Qwen | 128K | `$1.85 / $5.55 / $0.160` | General reasoning & structured tool calling |
| `qwen3.8-flash` | Alibaba Qwen | 128K | `$0.125 / $0.42 / $0.016` | Fast classification & lightweight helpers |
| `glm-5.4` | Zhipu AI | 128K | `$1.25 / $4.30 / $0.310` | Balanced flagship with reliable tool use |
| `glm-5.3` | Zhipu AI | 128K | `$1.25 / $4.30 / $0.310` | Daily coding & bilingual technical workflows |
| `glm-5.3-flash` | Zhipu AI | 128K | `$0.125 / $0.43 / $0.036` | Low-cost quick drafts & reasoning (`~$0.080/1M` on Standard) |
| `minimax-m4` | MiniMax | 256K | `$0.77 / $3.08 / $0.050` | High-throughput long-running coding agents |
| `minimax-m3` | MiniMax | 128K | `$0.65 / $2.60 / $0.130` | Fast multi-turn tool sessions |
| `doubao-seed-2.1-pro` | ByteDance | 128K | `$0.92 / $4.62 / $0.185` | Engineering synthesis |
| `doubao-seed-2.1-turbo` | ByteDance | 128K | `$0.46 / $2.31 / $0.095` | High-speed autocomplete & batch edits |
| `hunyuan-4` | Tencent | 128K | `$0.92 / $2.77 / $0.050` | Cross-lingual engineering tasks |
| `ernie-5.1` | Baidu | 128K | `$0.62 / $2.77 / $0.000` | Knowledge-heavy docs & reasoning |

---

## Want One Unified Key & Hard Spend Caps?

If you don't want to manage 8 separate vendor accounts and balances, **[Zichuan AI](https://www.useleadbrief.com/?lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_starter)** (Creem USD checkout displays `"Zichuan AI"`) runs a stateless Singapore edge gateway covering all 16 models above with USD checkout, 30-minute Prompt Cache affinity, and synchronous `HTTP 402` hard spend caps (`subscription_only` mode):

- **7-Day Free Trial — No Credit Card Required** (verified-email signup unlocks 30 free requests/day for 7 days across 4 fast coding models: `deepseek-v4.1-flash`, `qwen3.8-flash`, `glm-5.3-flash`, `minimax-m3`): [Start 7-Day Free Trial](https://www.useleadbrief.com/login?mode=register&lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_free_trial)
- **$6 Starter Pack — No Signup Required** (60,000 credits, 180-day validity, 2-step instant `zc-vk-...` key on payment return across all 16 models, zero recurring billing): [Instant $6 Checkout](https://www.useleadbrief.com/wallet?tab=pack&pack=pack_60k&lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_starter)
- **$19/mo DeepSeek Dual-Core Coding Plan (`deepseek_coding`)** — 220,000 monthly credits (~27,400 Flash turns + DeepSeek V4 Pro), flat 24/7 rate with zero peak-hour 2× surge & **zero 5-hour lockout**: [Start $19/mo DeepSeek Plan](https://www.useleadbrief.com/wallet?plan=deepseek_coding&lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_deepseek19)
- **$1 Micro-Trial Pack — Free Account Sign-In** (6,000 credits, 30-day validity, limit 1/account): [Unlock $1 Micro-Trial](https://www.useleadbrief.com/wallet?tab=pack&pack=pack_6k&lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_starter)
- **Starter ($11/mo · 120k) / Standard ($31/mo · 360k) / Team ($51 or $170/seat/mo · 3+ seats)** — All 16 models + **zero 5-hour lockout** + up to **42% off official API pricing** (see [16-Model Transparent Pricing Table](https://docs.useleadbrief.com/en/models/)): [Compare All 11 USD SKUs](https://www.useleadbrief.com/subscription?lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_starter)
- **Free AI Coding Cost Calculator & 1-Click Config Generator**: [docs.useleadbrief.com/en/calculator](https://docs.useleadbrief.com/en/calculator?utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_calculator) — Model your monthly Claude Code / Cline / Cursor / n8n bill and copy ready-to-paste configs
- **CrewAI / LangGraph Python `HTTP 402` Guardrail Template**: [`templates/crewai-langgraph-402-guardrail.py`](./templates/crewai-langgraph-402-guardrail.py) — Drop-in two-tier model router (`deepseek-v4.1-flash` + `qwen4-max`) with synchronous `HTTP 402` terminal circuit breaker
- **n8n Multi-Client Budget Isolation Template**: [`templates/n8n-multi-client-zichuan.json`](./templates/n8n-multi-client-zichuan.json) — Per-client Virtual Key isolation, two-tier model routing (`deepseek-v4.1-flash` + `qwen4-max`), and `HTTP 402` spend-cap alerting
- **Production Integration & Cost Guides**: [OpenClaw](https://docs.useleadbrief.com/en/integrations/openclaw-deepseek-qwen-api-setup) · [TRAE & Cherry Studio](https://docs.useleadbrief.com/en/integrations/trae-cherry-studio-deepseek-api-setup) · [CrewAI & LangGraph](https://docs.useleadbrief.com/en/integrations/crewai-langgraph-deepseek-api) · [Dify & Flowise](https://docs.useleadbrief.com/en/integrations/dify-flowise-openai-compatible-api) · [Claude Code vs Cursor vs Cline Cost](https://docs.useleadbrief.com/en/guide/claude-code-vs-cursor-vs-cline-api-cost) · [Prevent Runaway Agent Bills (HTTP 402)](https://docs.useleadbrief.com/en/troubleshooting/prevent-runaway-ai-agent-api-bills-402-cap) · [All 79 Guides](https://docs.useleadbrief.com/en/?utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_starter)

---

## Run Tests

```bash
npm test
```

More copy-paste 1-liner setups live in [`examples/README.md`](./examples/README.md). Release history is tracked in [`CHANGELOG.md`](./CHANGELOG.md).

## License

[MIT](./LICENSE)

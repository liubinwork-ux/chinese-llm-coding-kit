# Chinese LLM Coding Kit

[![CI](https://github.com/liubinwork-ux/chinese-llm-coding-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/liubinwork-ux/chinese-llm-coding-kit/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/chinese-llm-coding-kit?color=4f46e5)](https://www.npmjs.com/package/chinese-llm-coding-kit)
[![npm downloads](https://img.shields.io/npm/dm/chinese-llm-coding-kit?color=059669)](https://www.npmjs.com/package/chinese-llm-coding-kit)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](./package.json)

A **zero-dependency Node.js 18+ MIT toolkit** to audit local coding-agent token overhead, verify OpenAI/Anthropic gateway compatibility, generate tool configs, estimate Prompt Cache savings, and output shareable TTFT benchmarks for **16 Chinese LLMs** (`DeepSeek V4`, `Qwen4 Max`, `GLM-5.4/5.3`, `Kimi K3.1 Pro`, `MiniMax M4/M3`, `Doubao Seed 2.1`, `Hunyuan 4`, `ERNIE 5.1`) inside **Claude Code**, **OpenAI Codex CLI (`wire_api = "responses"`)**, **Oh My Pi (`omp`)**, **OpenCode**, **Cursor**, and **Cline**.

Works with **any official vendor key** (`deepseek`, `moonshot`, `dashscope`, `zhipu`), any custom OpenAI/Anthropic-compatible gateway, or an optional hosted endpoint.

---

## 30-Second Quick Start (`npx`, Zero Clone)

```bash
# 1. Offline audit: catch oversized CLAUDE.md/AGENTS.md, missing Codex wire_api, and missing fast-model routing
npx chinese-llm-coding-kit audit

# 2. Compatibility doctor: verify /v1/models, SSE usage chunks, Anthropic /v1/messages & 402 vs 429 semantics
npx chinese-llm-coding-kit doctor --base-url https://api.deepseek.com/v1 --api-key "$DEEPSEEK_API_KEY"

# 3. List all 16 models with official list & prompt-cache rates
npx chinese-llm-coding-kit list --tier flagship

# 4. Estimate monthly savings from Flagship + Flash routing & Prompt Cache hits
npx chinese-llm-coding-kit cost --turns 90 --flash-pct 70 --cache-pct 75

# 5. Generate drop-in configs (works with official keys or any custom gateway)
npx chinese-llm-coding-kit setup --tool claude-code --provider deepseek
npx chinese-llm-coding-kit setup --tool codex --provider custom --base-url https://your-gateway.example/v1 --out ~/.codex/config.toml
npx chinese-llm-coding-kit setup --tool omp --provider moonshot --out ~/.omp/agent/models.yml
npx chinese-llm-coding-kit setup --tool opencode --provider dashscope --out opencode.json

# 6. Run a streaming TTFT & cache-hit benchmark and emit a shareable Markdown card (never prints API keys)
npx chinese-llm-coding-kit bench \
  --base-url https://api.deepseek.com/v1 \
  --api-key "$DEEPSEEK_API_KEY" \
  --models deepseek-v4.1-flash,deepseek-v4-pro \
  --markdown
```

---

## What Each Command Does

| Command | Network / Key | Purpose |
| :--- | :---: | :--- |
| `audit [--cwd PATH] [--json]` | Offline | Estimates `CLAUDE.md` / `AGENTS.md` per-turn token overhead (>4,000 token warning), checks `~/.codex/config.toml` for `wire_api = "responses"`, checks `opencode.json` for `small_model`, and checks `ANTHROPIC_SMALL_FAST_MODEL`. |
| `doctor [--base-url] [--anthropic-base-url] [--api-key] [--model] [--json]` | Yes | Runs 4 compatibility checks: `GET /v1/models`, OpenAI SSE streaming with `stream_options.include_usage` (flags missing usage chunks), native Anthropic `/v1/messages` SSE, and `HTTP 402` vs `429` + `Retry-After` error semantics. |
| `list [--tier flagship\|fast\|coding] [--json]` | Offline | Prints published vendor list rates (input / output / cache read per 1M tokens) and recommended coding roles for 16 models. |
| `cost [--turns] [--days] [--flash-pct] [--cache-pct] [--flagship] [--flash] [--json]` | Offline | Deterministic monthly token-bill comparison between a single flagship baseline and two-tier Flagship + Flash routing. |
| `setup --tool <tool> --provider <preset> [--out PATH]` | Offline | Generates ready-to-use configs for `claude-code`, `codex`, `omp`, `opencode`, `cursor`, and `cline`. |
| `bench --base-url --api-key [--models] [--markdown\|--json]` | Yes | Streams live chat completions from your own network and reports TTFT, total latency, output tok/s, prompt/cache tokens, and `HTTP 402` hard-cap behavior. |

---

## Supported Tools

- **Claude Code** — Anthropic `/v1/messages` env script (`ANTHROPIC_BASE_URL`, `ANTHROPIC_MODEL`, `ANTHROPIC_SMALL_FAST_MODEL`)
- **OpenAI Codex CLI** — `~/.codex/config.toml` with `wire_api = "responses"`
- **Oh My Pi (`omp`)** — `~/.omp/agent/models.yml` (`api: openai-completions`)
- **OpenCode** — `opencode.json` with primary `model` + fast `small_model`
- **Cursor / Grok Build** — OpenAI-compatible override snippet
- **Cline** — OpenAI provider JSON with prompt-cache flag
- **Python / n8n / CrewAI / LangGraph** — Templates in [`templates/`](./templates/) (including a synchronous `HTTP 402` circuit-breaker example)

---

## 16 Active Chinese LLMs Reference

| Model ID | Vendor | Context | Official List In / Out / Cache ($/1M) | Recommended Coding Role |
| :--- | :--- | ---: | :--- | :--- |
| `deepseek-v4.1-flash` | DeepSeek | 128K | `$0.15 / $0.60 / $0.015` | High-frequency sub-agent: lint, commit, grep |
| `deepseek-v4-pro` | DeepSeek | 128K | `$1.85 / $3.70 / $0.160` | Daily flagship coding & debugging |
| `kimi-k3.1-pro` | Moonshot | 256K | `$2.00 / $10.50 / $0.200` | Long-context repo comprehension |
| `kimi-k2.7-code` | Moonshot | 256K | `$1.00 / $4.15 / $0.250` | Code-specialized patch & agent loops |
| `qwen4-max` | Alibaba Qwen | 128K | `$1.55 / $4.65 / $0.080` | Architecture & multi-module refactoring |
| `qwen3.8-max` | Alibaba Qwen | 128K | `$1.85 / $5.55 / $0.160` | General reasoning & structured tool calling |
| `qwen3.8-flash` | Alibaba Qwen | 128K | `$0.125 / $0.42 / $0.016` | Fast classification & lightweight helpers |
| `glm-5.4` | Zhipu AI | 128K | `$1.25 / $4.30 / $0.310` | Balanced flagship with reliable tool use |
| `glm-5.3` | Zhipu AI | 128K | `$1.25 / $4.30 / $0.310` | Daily coding & bilingual workflows |
| `glm-5.3-flash` | Zhipu AI | 128K | `$0.125 / $0.43 / $0.036` | Low-cost quick drafts & triage |
| `minimax-m4` | MiniMax | 256K | `$0.77 / $3.08 / $0.050` | Long-running coding agent sessions |
| `minimax-m3` | MiniMax | 128K | `$0.65 / $2.60 / $0.130` | Fast multi-turn tool sessions |
| `doubao-seed-2.1-pro` | ByteDance | 128K | `$0.92 / $4.62 / $0.185` | Engineering synthesis |
| `doubao-seed-2.1-turbo` | ByteDance | 128K | `$0.46 / $2.31 / $0.095` | Fast autocomplete & batch edits |
| `hunyuan-4` | Tencent | 128K | `$0.92 / $2.77 / $0.050` | Cross-lingual engineering tasks |
| `ernie-5.1` | Baidu | 128K | `$0.62 / $2.77 / $0.000` | Knowledge-heavy docs & reasoning |

---

## Install as an AI Agent Skill or Companion MCP Server

- **Agent Skill (`SKILL.md`)**: `npx skills add liubinwork-ux/chinese-llm-coding-kit`
- **Companion MCP Server (`0` deps)**: [`liubinwork-ux/chinese-llm-coding-mcp`](https://github.com/liubinwork-ux/chinese-llm-coding-mcp) (`npx -y chinese-llm-coding-mcp`)

## Templates & Tests

- [`templates/crewai-langgraph-402-guardrail.py`](./templates/crewai-langgraph-402-guardrail.py) — Drop-in two-tier router with synchronous `HTTP 402` terminal circuit breaker
- [`templates/n8n-multi-client-zichuan.json`](./templates/n8n-multi-client-zichuan.json) — Per-client Virtual Key isolation & spend-cap alerting workflow
- [`examples/README.md`](./examples/README.md) — Copy-paste 1-liners · [`CHANGELOG.md`](./CHANGELOG.md) — Release history

```bash
npm test
```

---

## Optional Hosted Gateway (Disclosure: Zichuan AI)

Everything above works standalone with your own official vendor keys. If you prefer a single USD-billed key instead of managing separate vendor balances, this toolkit is maintained alongside **[Zichuan AI (`useleadbrief.com`)](https://www.useleadbrief.com/?lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_starter)** — a stateless Go edge gateway in Singapore exposing these 16 Chinese LLMs (no Claude/GPT/Gemini resale) over OpenAI `/v1`, `/v1/responses`, and native Anthropic `/v1/messages` with 30-minute Prompt Cache affinity, zero 5-hour lockouts, and synchronous `HTTP 402` hard caps.

- **7-day free trial (no card, 30 fast calls/day, 32K ctx)**: [Sign up](https://www.useleadbrief.com/login?mode=register&lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_free_trial)
- **Self-serve USD pricing via Creem**: `$1` micro-trial (signed-in) · `$6` instant key (no signup) · `$11/mo` Starter · `$19/mo` DeepSeek Coding Plan · `$31/mo` Standard · Team `$51/$170` per seat ([Compare plans](https://www.useleadbrief.com/subscription?lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_starter))
- **Docs & interactive cost calculator**: [docs.useleadbrief.com/en/calculator](https://docs.useleadbrief.com/en/calculator?utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=oss_calculator) · [Benchmark math](https://docs.useleadbrief.com/en/benchmarks/coding-agents-2026) · [Canonical facts](https://docs.useleadbrief.com/en/facts)

## License

[MIT](./LICENSE)

# Changelog

All notable changes to `chinese-llm-coding-kit` are documented in this file.

## [1.2.0] - 2027-01-02

### Added
- `audit` offline command (`runAudit`) to inspect `CLAUDE.md` / `AGENTS.md` per-turn token overhead (>4,000 tokens warning), `~/.codex/config.toml` missing `wire_api = "responses"`, `~/.omp/agent/models.yml`, `opencode.json`, and `ANTHROPIC_SMALL_FAST_MODEL` dual-tier routing gaps — zero API key required.
- `doctor` compatibility probe (`runDoctor`) running 4 checks against any OpenAI/Anthropic-compatible endpoint: `/v1/models`, streaming SSE `usage` chunk emission (`stream_options.include_usage`), native Anthropic `/v1/messages` SSE support, and error semantics (`HTTP 402` vs `429` + `Retry-After`).
- `bench --markdown` (alias `--share`) and `--json` flags producing shareable benchmark cards (host only, never printing API keys), capturing `promptTokens`, `cachedTokens`, `retryAfter`, and `hardCap402`.

### Changed
- Refactored `README.md` into a concise, developer-first Show HN layout leading with CLI capabilities before optional hosted gateway disclosure.

## [1.1.0] - 2026-12-31

### Added
- `--tool codex` generator outputting `~/.codex/config.toml` configured with `wire_api = "responses"` for OpenAI Codex CLI.
- `cost` terminal estimator subcommand (`npx chinese-llm-coding-kit cost --turns <N> --flash-pct <P> --cache-pct <C> [--json]`) modeling Flagship + Flash split savings, Prompt Cache discounts, and recommended hard-capped USD plans.
- shields.io npm version, npm downloads, MIT license, and zero-dependency badges in `README.md`.
- Updated `skills/chinese-llm-coding-kit/SKILL.md` for Codex CLI, Oh My Pi (`omp`), and the `cost` estimator.
- Canonical Zichuan AI entity summary and links to the [2026 Coding Agent Cost Benchmark](https://docs.useleadbrief.com/en/benchmarks/coding-agents-2026) and [`llms-full.txt`](https://docs.useleadbrief.com/llms-full.txt).

## [1.0.2]

### Added
- `--tool omp` generator outputting `~/.omp/agent/models.yml` (`api: openai-completions`) for Oh My Pi (`omp`).
- Direct 7-day no-card free trial CTA and updated social preview hero (`assets/github-social-v3.jpg`).

## [1.0.1]

### Changed
- Synced whole-dollar USD pricing (`$6` instant starter pack, `$1` micro-trial pack, `$11/mo` Starter, `$19/mo` DeepSeek Coding Plan, `$31/mo` Standard to `$231/mo` Max 20x, `$51/$170` Team seats) and 7-day free trial details across `README.md` and `SKILL.md`.
- Added MIT `templates/crewai-langgraph-402-guardrail.py` (`HTTP 402` terminal circuit breaker) and `templates/n8n-multi-client-zichuan.json` (multi-client Virtual Key isolation).
- Added free AI coding cost calculator link (`docs.useleadbrief.com/en/calculator`).

## [1.0.0]

### Added
- Initial zero-dependency Node.js 18+ CLI (`bin/cli.mjs`) with `list`, `setup`, and `bench` (streaming SSE TTFT and tokens/sec benchmark) across 16 Chinese LLMs with official public list pricing.
- Config generators and templates for Claude Code, OpenCode, Cursor, Cline, and Python OpenAI SDK.
- Agent Skills manifest (`skills/chinese-llm-coding-kit/SKILL.md`) for `npx skills add liubinwork-ux/chinese-llm-coding-kit`.
- npm packaging fixes (`data/` and `templates/` included in tarball, symlinked `node_modules/.bin` resolution, normalized `bin` path for npm 11).

# Claude Code Two-Tier DeepSeek V4 Pro + Flash Routing

Run **Claude Code** on native Anthropic `/v1/messages` with a flagship/fast split so grep, lint, and subagent loops use low-cost Flash tokens while architecture and multi-file edits keep Pro reasoning.

## Quick Setup (Works with Direct Vendor APIs or Zichuan AI)

```bash
# Option A: Zichuan AI (unified 16-model gateway, 30-min sticky Prompt Cache, HTTP 402 hard cap)
export ANTHROPIC_BASE_URL="https://api.useleadbrief.com"
export ANTHROPIC_AUTH_TOKEN="${ZICHUAN_API_KEY}"

# Option B: Direct DeepSeek Anthropic-compatible endpoint
# export ANTHROPIC_BASE_URL="https://api.deepseek.com/anthropic"
# export ANTHROPIC_AUTH_TOKEN="${DEEPSEEK_API_KEY}"

# Two-tier routing (cuts subagent token burn significantly)
export ANTHROPIC_MODEL="deepseek-v4-pro"
export ANTHROPIC_SMALL_FAST_MODEL="deepseek-v4.1-flash"

claude
```

## Audit Bloat Before Running Long Sessions

Oversized `CLAUDE.md` / `AGENTS.md` files are resent on every turn. Audit your config locally (zero network calls):

```bash
npx chinese-llm-coding-kit audit
```

Verify your gateway supports native `/v1/messages` streaming SSE, `include_usage`, and `HTTP 402` fail-fast semantics:

```bash
npx chinese-llm-coding-kit doctor --base-url https://api.useleadbrief.com/v1 --api-key "$ZICHUAN_API_KEY"
```

## Further Reading

- [Interactive Coding Agent Cost Calculator](https://docs.useleadbrief.com/en/calculator)
- [Claude Code Token Optimization & Prompt Cache](https://docs.useleadbrief.com/en/troubleshooting/claude-code-token-optimization-prompt-cache)
- [7-Day Free Trial (no card, 30 fast calls/day)](https://www.useleadbrief.com/login?mode=register&lang=en)

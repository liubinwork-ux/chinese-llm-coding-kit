# Copy-Paste Setup Examples

Ready-to-run 1-liner setups for wiring **16 Chinese LLMs** (`deepseek-v4.1-flash`, `deepseek-v4-pro`, `kimi-k3.1-pro`, `qwen4-max`, `glm-5.4`, `minimax-m4`, and more) into your coding agent or automation workflow.

## Get a Key (Optional — Works With Any Official Vendor Key Too)

- **7-Day Free Trial (no credit card, 30 calls/day across 4 fast models, 32K context / 45 credits)**: [Start 7-Day Free Trial →](https://www.useleadbrief.com/login?mode=register&lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=examples_readme)
- **$6 Instant Starter Pack (no signup, 60,000 credits, 180-day validity, all 16 models)**: [Instant $6 Key →](https://www.useleadbrief.com/wallet?tab=pack&pack=pack_60k&lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=examples_readme)
- **$19/mo DeepSeek Coding Plan (220,000 monthly credits, zero 5-hour lockout)**: [Start $19/mo DeepSeek Plan →](https://www.useleadbrief.com/wallet?plan=deepseek_coding&lang=en&utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=examples_readme)
- **Interactive Cost Calculator**: [docs.useleadbrief.com/en/calculator](https://docs.useleadbrief.com/en/calculator?utm_source=github&utm_medium=repo_chinese_llm_coding_kit&utm_campaign=examples_readme)

---

## 1. Claude Code (Anthropic `/v1/messages`)

```bash
npx chinese-llm-coding-kit setup --tool claude-code --provider zichuan --out ~/.zichuan-claude.env.sh && export ZICHUAN_API_KEY="$ZICHUAN_API_KEY" && source ~/.zichuan-claude.env.sh && claude
```

Pairs `deepseek-v4-pro` (`ANTHROPIC_MODEL`) with `deepseek-v4.1-flash` (`ANTHROPIC_SMALL_FAST_MODEL`).

---

## 2. OpenAI Codex CLI (`wire_api = "responses"`)

```bash
npx chinese-llm-coding-kit setup --tool codex --provider zichuan --out ~/.codex/config.toml && export ZICHUAN_API_KEY="$ZICHUAN_API_KEY" && codex
```

Targets `https://api.useleadbrief.com/v1` with `wire_api = "responses"` and `model_provider = "zichuan"`.

---

## 3. Oh My Pi (`omp`)

```bash
npx chinese-llm-coding-kit setup --tool omp --provider zichuan --out ~/.omp/agent/models.yml && export ZICHUAN_API_KEY="$ZICHUAN_API_KEY" && omp --model zichuan/deepseek-v4.1-flash
```

Configures `api: openai-completions` referencing `ZICHUAN_API_KEY`.

---

## 4. OpenCode

```bash
npx chinese-llm-coding-kit setup --tool opencode --provider zichuan --out opencode.json && export ZICHUAN_API_KEY="$ZICHUAN_API_KEY" && opencode
```

Wires all 16 active Chinese models into `opencode.json`.

---

## 5. Cursor

```bash
npx chinese-llm-coding-kit setup --tool cursor --provider zichuan
```

Paste the generated `overrideOpenAIBaseURL` and model ID into Cursor Settings → Models. To point straight at DeepSeek instead, pass `--provider deepseek`.

---

## 6. Cline

```bash
npx chinese-llm-coding-kit setup --tool cline --provider custom --base-url https://api.useleadbrief.com/v1 --model glm-5.4
```

Outputs `openAiBaseUrl` and `openAiModelId` JSON ready to import or copy into Cline settings.

---

## 7. CrewAI / LangGraph Python `HTTP 402` Budget Guardrail

Uses [`../templates/crewai-langgraph-402-guardrail.py`](../templates/crewai-langgraph-402-guardrail.py) to route high-volume worker tasks to `deepseek-v4.1-flash` and planning to `qwen4-max`, failing fast with `HardBudgetCapError` on synchronous `HTTP 402`:

```bash
export ZICHUAN_API_KEY="zc-vk-your-isolated-client-key" && python3 templates/crewai-langgraph-402-guardrail.py
```

Guide: [Prevent Runaway AI Agent Bills (`HTTP 402`)](https://docs.useleadbrief.com/en/troubleshooting/prevent-runaway-ai-agent-api-bills-402-cap)

---

## 8. n8n Multi-Client Budget Isolation

Import [`../templates/n8n-multi-client-zichuan.json`](../templates/n8n-multi-client-zichuan.json) directly into n8n (**Workflows → Import from File**) and bind one Virtual Key env var per client:

```bash
export ZC_KEY_CLIENT_ACME="zc-vk-acme-key"
export ZC_KEY_CLIENT_BETA="zc-vk-beta-key"
export ZC_KEY_DEFAULT="zc-vk-default-key"
```

Routes `triage` / `extract` / `classify` / `summarize` to `deepseek-v4.1-flash`, `reasoning` to `qwen4-max`, and `coding` to `deepseek-v4-pro`, enforcing hard per-client spend caps via isolated Virtual Keys.

---

## Bonus: Estimate Monthly Cost & Benchmark Live TTFT

```bash
# Estimate Flagship + Flash split savings right in your terminal
npx chinese-llm-coding-kit cost --turns 90 --flash-pct 70 --cache-pct 75

# Measure streaming TTFT and output tokens/sec against your own key
npx chinese-llm-coding-kit bench \
  --base-url https://api.useleadbrief.com/v1 \
  --api-key "$ZICHUAN_API_KEY" \
  --models deepseek-v4.1-flash,deepseek-v4-pro,kimi-k3.1-pro,glm-5.4
```

---

## Detailed Copy-Paste Guides

- [Claude Code Two-Tier DeepSeek V4 Pro + Flash Routing](./claude-code-deepseek-v4-routing.md)
- [OpenAI Codex CLI (`wire_api = "responses"`)](./codex-cli-deepseek-responses.md)
- [OpenCode & Oh My Pi (`omp`) Dual-Model Setup](./opencode-and-omp-dual-model.md)
- [Fail-Fast `HTTP 402` Budget Guardrail (Python)](./http-402-budget-guardrail.md)


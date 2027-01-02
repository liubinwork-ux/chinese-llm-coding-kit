# OpenAI Codex CLI Setup with DeepSeek V4 & Qwen4 Max (`wire_api = "responses"`)

Codex CLI expects the OpenAI **Responses API** (`POST /v1/responses`). Use this `~/.codex/config.toml` template with `wire_api = "responses"` so streaming tool calls work without downgrading to legacy chat completions.

## `~/.codex/config.toml`

```toml
model = "deepseek-v4-pro"
model_provider = "zichuan"

[model_providers.zichuan]
name = "Zichuan AI"
base_url = "https://api.useleadbrief.com/v1"
env_key = "ZICHUAN_API_KEY"
wire_api = "responses"
```

Generate it automatically via CLI:

```bash
npx chinese-llm-coding-kit setup --tool codex --provider zichuan --out ~/.codex/config.toml
export ZICHUAN_API_KEY="your-api-key"
codex

# Switch to low-cost fast edits on the fly
codex -m deepseek-v4.1-flash
```

## Common Pitfalls

1. **Missing `wire_api = "responses"`**: older Codex configs default to an incompatible endpoint. Run `npx chinese-llm-coding-kit audit` offline to detect this automatically.
2. **Unbounded overnight loops**: set a per-key credit budget cap so runaway retries stop synchronously on `HTTP 402` instead of draining your balance.

## Further Reading

- [Codex CLI Custom Provider Guide](https://docs.useleadbrief.com/en/integrations/codex-cli-custom-provider)
- [16-Model Pricing Comparison](https://docs.useleadbrief.com/en/compare)

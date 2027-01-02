# OpenCode & Oh My Pi (`omp`) Dual-Model Setup

Configure **OpenCode** (`opencode.json`) and **Oh My Pi (`omp`)** (`~/.omp/agent/models.yml`) to pair a flagship reasoning model (`deepseek-v4-pro` or `qwen4-max`) with a fast worker model (`deepseek-v4.1-flash`).

## 1. OpenCode (`opencode.json`)

```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "zichuan": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "Zichuan AI",
      "options": {
        "baseURL": "https://api.useleadbrief.com/v1",
        "apiKey": "{env:ZICHUAN_API_KEY}"
      },
      "models": {
        "deepseek-v4-pro": { "name": "deepseek-v4-pro" },
        "deepseek-v4.1-flash": { "name": "deepseek-v4.1-flash" },
        "qwen4-max": { "name": "qwen4-max" }
      }
    }
  },
  "model": "zichuan/deepseek-v4-pro",
  "small_model": "zichuan/deepseek-v4.1-flash"
}
```

## 2. Oh My Pi (`~/.omp/agent/models.yml`)

```yaml
providers:
  zichuan:
    baseUrl: https://api.useleadbrief.com/v1
    apiKey: ZICHUAN_API_KEY
    api: openai-completions
    models:
      - id: deepseek-v4-pro
        name: deepseek-v4-pro
        contextWindow: 128000
      - id: deepseek-v4.1-flash
        name: deepseek-v4.1-flash
        contextWindow: 128000
      - id: qwen4-max
        name: qwen4-max
        contextWindow: 128000
```

Generate directly with any provider (`zichuan`, `deepseek`, `moonshot`, `dashscope`, `zhipu`, `custom`):

```bash
npx chinese-llm-coding-kit setup --tool opencode --provider zichuan --out opencode.json
npx chinese-llm-coding-kit setup --tool omp --provider zichuan --out ~/.omp/agent/models.yml
npx chinese-llm-coding-kit audit
```

## Further Reading

- [Oh My Pi (`omp`) Setup Guide](https://docs.useleadbrief.com/en/integrations/oh-my-pi-omp-deepseek-api)
- [OpenCode Setup Guide](https://docs.useleadbrief.com/en/guide/opencode)

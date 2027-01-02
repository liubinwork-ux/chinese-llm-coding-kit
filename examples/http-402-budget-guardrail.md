# Fail-Fast `HTTP 402` Budget Guardrail for Autonomous Agent Loops

OpenAI and Anthropic SDKs automatically retry `HTTP 429` (rate limit) responses with exponential backoff — great for transient throttling, terrible when a budget cap is exhausted and an overnight agent loop hammers your gateway.

Return or handle **`HTTP 402 Payment Required` with NO `Retry-After` header** so agents stop cleanly on hard spend limits.

## Minimal Python Wrapper

```python
import os
import urllib.error
import urllib.request
import json

class HardBudgetCapError(RuntimeError):
    """Raised immediately when a prepaid or per-key credit ceiling is hit."""

def call_chat_completion(messages: list[dict], model: str = "deepseek-v4.1-flash") -> dict:
    base_url = os.environ.get("OPENAI_BASE_URL", "https://api.useleadbrief.com/v1").rstrip("/")
    api_key = os.environ["ZICHUAN_API_KEY"]
    req = urllib.request.Request(
        f"{base_url}/chat/completions",
        data=json.dumps({"model": model, "messages": messages}).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        body = err.read().decode("utf-8", errors="replace")
        # Stop immediately on hard cap (no retry!)
        if err.code == 402:
            raise HardBudgetCapError(f"Hard spend cap reached (HTTP 402): {body}") from err
        raise
```

## Verify Your Gateway's 402 vs 429 Behavior

```bash
npx chinese-llm-coding-kit doctor --base-url https://api.useleadbrief.com/v1 --api-key "$ZICHUAN_API_KEY"
```

## Further Reading

- [Prevent Runaway AI Agent Bills (`HTTP 402` Hard Caps)](https://docs.useleadbrief.com/en/troubleshooting/prevent-runaway-ai-agent-api-bills-402-cap)
- [Why No Gray-Market Pools & 4-Step Verification Checklist](https://docs.useleadbrief.com/en/guide/no-gray-pool-compliant-coding-gateway)

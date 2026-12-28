"""
Drop-in two-tier model router + hard HTTP 402 budget circuit breaker
for CrewAI, LangGraph, AutoGen, and custom Python AI agents.

Usage:
  export ZICHUAN_API_KEY="zc-vk-your-isolated-client-key"
  python3 templates/crewai-langgraph-402-guardrail.py

Docs:
  - https://docs.useleadbrief.com/en/troubleshooting/prevent-runaway-ai-agent-api-bills-402-cap
  - https://docs.useleadbrief.com/en/integrations/crewai-langgraph-deepseek-api
  - Free Cost Calculator: https://docs.useleadbrief.com/en/calculator
"""

import os
import sys
from openai import OpenAI, APIStatusError

BASE_URL = os.getenv("ZICHUAN_BASE_URL", "https://api.useleadbrief.com/v1")
API_KEY = os.getenv("ZICHUAN_API_KEY", "")

# Two-tier model routing:
# - WORKER_MODEL: high-volume extraction, classification, log summaries (~$0.087/1M on Standard, -41.7% off official API)
# - PLANNER_MODEL: complex multi-step reasoning & architecture (-27.2% off official API)
WORKER_MODEL = os.getenv("WORKER_MODEL", "deepseek-v4.1-flash")
PLANNER_MODEL = os.getenv("PLANNER_MODEL", "qwen4-max")


class HardBudgetCapError(RuntimeError):
    """Raised when the gateway returns HTTP 402 (prepaid / subscription_only ceiling reached)."""


def build_client() -> OpenAI:
    if not API_KEY:
        raise ValueError("Set ZICHUAN_API_KEY to an isolated per-client or per-agent Virtual Key.")
    return OpenAI(base_url=BASE_URL, api_key=API_KEY)


def call_with_402_guardrail(client: OpenAI, prompt: str, *, tier: str = "worker") -> str:
    model = PLANNER_MODEL if tier == "planner" else WORKER_MODEL
    try:
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            timeout=120.0,
        )
        return response.choices[0].message.content or ""
    except APIStatusError as exc:
        if exc.status_code == 402:
            # Terminal stop: never feed HTTP 402 into exponential backoff!
            raise HardBudgetCapError(
                f"Virtual Key reached its hard HTTP 402 budget cap on model={model}. "
                "Halt agent loop and notify Ops."
            ) from exc
        raise


if __name__ == "__main__":
    try:
        client = build_client()
        reply = call_with_402_guardrail(client, "Return JSON: {\"status\": \"ok\"}", tier="worker")
        print(reply)
    except HardBudgetCapError as err:
        print(f"[CIRCUIT BREAKER] {err}", file=sys.stderr)
        sys.exit(2)

import os
from openai import OpenAI

# Works with any OpenAI-compatible Chinese LLM gateway (no +86 phone needed via Zichuan AI)
client = OpenAI(
    base_url=os.environ.get("OPENAI_BASE_URL", "https://api.useleadbrief.com/v1"),
    api_key=os.environ["ZICHUAN_API_KEY"],
)

# 1) Fast & ultra-low-cost sub-agent call (DeepSeek V4.1 Flash)
fast = client.chat.completions.create(
    model="deepseek-v4.1-flash",
    messages=[{"role": "user", "content": "Write a one-line conventional commit for adding retry backoff."}],
)
print("[Flash]", fast.choices[0].message.content)

# 2) Heavy flagship coding call (swap to kimi-k3.1-pro, qwen4-max, glm-5.4, or minimax-m4 anytime)
pro = client.chat.completions.create(
    model="deepseek-v4-pro",
    messages=[{"role": "user", "content": "Explain why exponential backoff needs jitter in 3 bullets."}],
)
print("[Pro]", pro.choices[0].message.content)

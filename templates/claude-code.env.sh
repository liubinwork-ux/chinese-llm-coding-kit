# Claude Code environment template (Anthropic /v1/messages compatible)
# Works with any Anthropic-compatible gateway for Chinese LLMs (no +86 phone required on Zichuan AI).
# Usage:
#   export ZICHUAN_API_KEY="zc-vk-your-key"
#   source templates/claude-code.env.sh
#   claude

export ANTHROPIC_BASE_URL="https://api.useleadbrief.com"
export ANTHROPIC_AUTH_TOKEN="${ZICHUAN_API_KEY:?Set ZICHUAN_API_KEY first}"

# Flagship reasoning/coding model + ultra-cheap fast model for sub-agents
export ANTHROPIC_MODEL="deepseek-v4-pro"
export ANTHROPIC_SMALL_FAST_MODEL="deepseek-v4.1-flash"
export ANTHROPIC_DEFAULT_SONNET_MODEL="deepseek-v4-pro"
export ANTHROPIC_DEFAULT_HAIKU_MODEL="deepseek-v4.1-flash"

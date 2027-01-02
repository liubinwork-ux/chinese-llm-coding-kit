#!/usr/bin/env node
/**
 * chinese-llm-coding-kit CLI (zero external dependencies, Node 18+)
 * Commands:
 *   list [--tier flagship|fast|coding] [--json]
 *   audit [--cwd PATH] [--json]
 *   doctor [--base-url URL] [--anthropic-base-url URL] [--api-key KEY] [--model MODEL] [--timeout 15000] [--json]
 *   setup --tool claude-code|codex|omp|opencode|cursor|cline [--provider zichuan|deepseek|moonshot|dashscope|zhipu|custom] [--base-url URL] [--model MODEL] [--fast-model MODEL] [--api-key KEY] [--out PATH]
 *   cost [--turns 90] [--days 22] [--flash-pct 70] [--cache-pct 75] [--flagship deepseek-v4-pro] [--flash deepseek-v4.1-flash] [--json]
 *   bench --base-url URL --api-key KEY [--models m1,m2,...] [--prompt "..."] [--max-tokens 128] [--timeout 30000] [--markdown|--json]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MODELS = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'data', 'models.json'), 'utf8'),
);

const PROVIDERS = {
  zichuan: {
    name: 'Zichuan AI (Unified 16 Chinese LLMs, Up to 42% Off, USD via Creem)',
    openaiBaseUrl: 'https://api.useleadbrief.com/v1',
    anthropicBaseUrl: 'https://api.useleadbrief.com',
    defaultModel: 'deepseek-v4-pro',
    defaultFastModel: 'deepseek-v4.1-flash',
    envKeyName: 'ZICHUAN_API_KEY',
  },
  deepseek: {
    name: 'DeepSeek Official API',
    openaiBaseUrl: 'https://api.deepseek.com/v1',
    anthropicBaseUrl: 'https://api.deepseek.com/anthropic',
    defaultModel: 'deepseek-chat',
    defaultFastModel: 'deepseek-chat',
    envKeyName: 'DEEPSEEK_API_KEY',
  },
  moonshot: {
    name: 'Moonshot Kimi Official API',
    openaiBaseUrl: 'https://api.moonshot.ai/v1',
    anthropicBaseUrl: 'https://api.moonshot.ai/anthropic',
    defaultModel: 'kimi-k3.1-pro',
    defaultFastModel: 'kimi-k2.7-code',
    envKeyName: 'MOONSHOT_API_KEY',
  },
  dashscope: {
    name: 'Alibaba DashScope (Qwen) International',
    openaiBaseUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1',
    anthropicBaseUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode',
    defaultModel: 'qwen4-max',
    defaultFastModel: 'qwen3.8-flash',
    envKeyName: 'DASHSCOPE_API_KEY',
  },
  zhipu: {
    name: 'Zhipu AI (GLM) Official API',
    openaiBaseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    anthropicBaseUrl: 'https://open.bigmodel.cn/api/anthropic',
    defaultModel: 'glm-5.4',
    defaultFastModel: 'glm-5.3-flash',
    envKeyName: 'ZHIPU_API_KEY',
  },
  custom: {
    name: 'Custom OpenAI/Anthropic Compatible Endpoint',
    openaiBaseUrl: 'https://your-gateway.example.com/v1',
    anthropicBaseUrl: 'https://your-gateway.example.com',
    defaultModel: 'deepseek-v4-pro',
    defaultFastModel: 'deepseek-v4.1-flash',
    envKeyName: 'LLM_API_KEY',
  },
};

function parseFlags(args) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if (token.startsWith('--')) {
      const eq = token.indexOf('=');
      if (eq !== -1) {
        flags[token.slice(2, eq)] = token.slice(eq + 1);
      } else if (args[i + 1] && !args[i + 1].startsWith('--')) {
        flags[token.slice(2)] = args[++i];
      } else {
        flags[token.slice(2)] = true;
      }
    } else {
      positional.push(token);
    }
  }
  return { flags, positional };
}

function printHelp() {
  console.log(`chinese-llm-coding-kit v1.2.0 — Zero-dependency CLI for 16 Top Chinese LLMs

Usage:
  chinese-llm-kit list [--tier flagship|fast|coding] [--json]
  chinese-llm-kit audit [--cwd PATH] [--json]
  chinese-llm-kit doctor [--base-url URL] [--anthropic-base-url URL] [--api-key KEY] [--model MODEL] [--json]
  chinese-llm-kit setup --tool <claude-code|codex|omp|opencode|cursor|cline> [options]
  chinese-llm-kit cost [--turns 90] [--days 22] [--flash-pct 70] [--cache-pct 75] [--flagship deepseek-v4-pro] [--flash deepseek-v4.1-flash] [--json]
  chinese-llm-kit bench --base-url <URL> --api-key <KEY> [--markdown|--json] [options]

Audit options (100% offline, no API key required):
  --cwd <path>         Project directory to inspect for CLAUDE.md / AGENTS.md / opencode.json (default: cwd)
  --json               Output machine-readable JSON

Doctor options (verify OpenAI/Anthropic gateway compatibility):
  --base-url <url>           OpenAI-compatible /v1 base URL (default: env OPENAI_BASE_URL or https://api.useleadbrief.com/v1)
  --anthropic-base-url <url> Anthropic /v1/messages base URL (default: --base-url without trailing /v1)
  --api-key <key>            API key (default: env OPENAI_API_KEY / ANTHROPIC_AUTH_TOKEN / ZICHUAN_API_KEY)
  --model <id>               Model ID for streaming checks (default: deepseek-v4.1-flash)
  --timeout <ms>             Per-check timeout in ms (default: 15000)
  --json                     Output machine-readable JSON

Setup options:
  --tool <name>        Target coding tool: claude-code, codex, omp, opencode, cursor, cline
  --provider <name>    Provider preset: zichuan (default), deepseek, moonshot, dashscope, zhipu, custom
  --base-url <url>     Override API base URL
  --model <id>         Primary flagship model ID (default: provider preset)
  --fast-model <id>    Fast sub-agent model ID (default: provider preset)
  --api-key <key>      API key placeholder or value (default: $PROVIDER_KEY env ref)
  --out <path>         Write generated config to file instead of stdout

Cost estimator options:
  --turns <n>          Coding agent turns per workday (default: 90)
  --days <n>           Workdays per month (default: 22)
  --flash-pct <n>      % of turns routed to fast model (default: 70)
  --cache-pct <n>      Prompt cache hit rate % (default: 75)
  --flagship <id>      Primary flagship model ID (default: deepseek-v4-pro)
  --flash <id>         Fast sub-agent model ID (default: deepseek-v4.1-flash)
  --json               Output machine-readable JSON

Benchmark options:
  --base-url <url>     OpenAI-compatible /v1 base URL (default: env OPENAI_BASE_URL or https://api.useleadbrief.com/v1)
  --api-key <key>      API key (default: env OPENAI_API_KEY or ZICHUAN_API_KEY)
  --models <csv>       Comma-separated model IDs (default: deepseek-v4.1-flash,deepseek-v4-pro,kimi-k3.1-pro,glm-5.4)
  --prompt <text>      Custom coding prompt
  --max-tokens <n>     Max output tokens per run (default: 128)
  --timeout <ms>       Per-request timeout in ms (default: 30000)
  --markdown, --share  Output a shareable Markdown benchmark card (host only, never prints API keys)
  --json               Output machine-readable JSON

Examples:
  npx chinese-llm-coding-kit audit
  npx chinese-llm-coding-kit doctor --base-url https://api.deepseek.com/v1 --api-key "$DEEPSEEK_API_KEY"
  npx chinese-llm-coding-kit list --tier flagship
  npx chinese-llm-coding-kit setup --tool claude-code --provider zichuan
  npx chinese-llm-coding-kit setup --tool codex --provider zichuan --out ~/.codex/config.toml
  npx chinese-llm-coding-kit setup --tool omp --provider zichuan --out ~/.omp/agent/models.yml
  npx chinese-llm-coding-kit cost --turns 120 --flash-pct 75 --cache-pct 80
  npx chinese-llm-coding-kit bench --base-url https://api.useleadbrief.com/v1 --api-key "$ZICHUAN_API_KEY" --markdown
`);
}

function cmdList(flags) {
  let rows = MODELS;
  if (flags.tier) {
    rows = rows.filter((m) => m.tier === String(flags.tier).toLowerCase());
  }
  if (flags.json) {
    console.log(JSON.stringify(rows, null, 2));
    return;
  }
  console.log('| Model ID | Vendor | Tier | Context | List In/Out/Cache ($/1M) | Best For |');
  console.log('| :--- | :--- | :--- | ---: | :--- | :--- |');
  for (const m of rows) {
    const prices = `$${m.list_in_usd_1m.toFixed(2)} / $${m.list_out_usd_1m.toFixed(2)} / $${m.list_cache_usd_1m.toFixed(3)}`;
    console.log(`| \`${m.id}\` | ${m.vendor} | ${m.tier} | ${m.context_k}K | ${prices} | ${m.best_for} |`);
  }
}

export function generateConfig({ tool, provider = 'zichuan', baseUrl, model, fastModel, apiKey }) {
  const preset = PROVIDERS[provider];
  if (!preset) {
    throw new Error(`Unknown provider "${provider}". Supported: ${Object.keys(PROVIDERS).join(', ')}`);
  }
  const openaiUrl = (baseUrl || preset.openaiBaseUrl).replace(/\/+$/, '');
  const anthropicUrl = (baseUrl ? baseUrl.replace(/\/v1\/?$/, '') : preset.anthropicBaseUrl).replace(/\/+$/, '');
  const primary = model || preset.defaultModel;
  const fast = fastModel || preset.defaultFastModel;
  const keyVal = apiKey || `\${${preset.envKeyName}:-your-api-key}`;

  switch (tool) {
    case 'claude-code':
      return [
        `# Claude Code (Anthropic Messages /v1/messages compatible) — ${preset.name}`,
        `# Usage: source claude-code.env.sh && claude`,
        `export ANTHROPIC_BASE_URL="${anthropicUrl}"`,
        `export ANTHROPIC_AUTH_TOKEN="${keyVal}"`,
        `export ANTHROPIC_MODEL="${primary}"`,
        `export ANTHROPIC_SMALL_FAST_MODEL="${fast}"`,
        `# Optional: map default Claude tiers to your chosen flagship + fast models`,
        `export ANTHROPIC_DEFAULT_SONNET_MODEL="${primary}"`,
        `export ANTHROPIC_DEFAULT_HAIKU_MODEL="${fast}"`,
        '',
      ].join('\n');

    case 'omp': {
      const ompModels =
        provider === 'zichuan'
          ? MODELS.map((m) => ({ id: m.id, name: m.name, contextWindow: m.context_k * 1024 }))
          : [
              { id: primary, name: primary, contextWindow: 128000 },
              ...(fast && fast !== primary ? [{ id: fast, name: fast, contextWindow: 128000 }] : []),
            ];
      const yamlLines = [
        `# Oh My Pi (omp) custom provider — ${preset.name}`,
        `# Save to ~/.omp/agent/models.yml, then run:`,
        `#   export ${preset.envKeyName}="zc-vk-your-key" && omp --model ${provider}/${fast || primary}`,
        'providers:',
        `  ${provider}:`,
        `    baseUrl: ${openaiUrl}`,
        `    apiKey: ${apiKey || preset.envKeyName}`,
        '    api: openai-completions',
        '    models:',
        ...ompModels.flatMap((m) => [
          `      - id: ${m.id}`,
          `        name: ${m.name}`,
          `        contextWindow: ${m.contextWindow}`,
        ]),
        '',
      ];
      return yamlLines.join('\n');
    }

    case 'opencode': {
      const modelsObj = {};
      if (provider === 'zichuan') {
        for (const m of MODELS) {
          modelsObj[m.id] = {
            name: m.name,
            limit: { context: m.context_k * 1024, output: 16384 },
          };
        }
      } else {
        modelsObj[primary] = { name: primary };
        if (fast && fast !== primary) modelsObj[fast] = { name: fast };
      }
      const cfg = {
        $schema: 'https://opencode.ai/config.json',
        provider: {
          [provider]: {
            npm: '@ai-sdk/openai-compatible',
            name: preset.name,
            options: {
              baseURL: openaiUrl,
              apiKey: apiKey || `{env:${preset.envKeyName}}`,
            },
            models: modelsObj,
          },
        },
        model: `${provider}/${primary}`,
        small_model: `${provider}/${fast}`,
      };
      return JSON.stringify(cfg, null, 2) + '\n';
    }

    case 'cursor': {
      const cfg = {
        note: 'Paste these values in Cursor -> Settings -> Models -> OpenAI API Key / Override OpenAI Base URL',
        provider: preset.name,
        overrideOpenAIBaseURL: openaiUrl,
        apiKey: apiKey || `Set your ${preset.envKeyName}`,
        recommendedCustomModels: [primary, fast, 'kimi-k3.1-pro', 'qwen4-max', 'glm-5.4', 'minimax-m4'].filter(
          (v, idx, arr) => arr.indexOf(v) === idx,
        ),
      };
      return JSON.stringify(cfg, null, 2) + '\n';
    }

    case 'codex': {
      return [
        `# OpenAI Codex CLI (~/.codex/config.toml) — ${preset.name}`,
        `# Note: modern Codex CLI requires wire_api = "responses" for custom OpenAI-compatible gateways.`,
        `# Usage:`,
        `#   export ${preset.envKeyName}="zc-vk-your-key"`,
        `#   codex`,
        `model_provider = "${provider}"`,
        `model = "${primary}"`,
        '',
        `[model_providers.${provider}]`,
        `name = "${preset.name}"`,
        `base_url = "${openaiUrl}"`,
        `env_key = "${preset.envKeyName}"`,
        `wire_api = "responses"`,
        '',
      ].join('\n');
    }

    case 'cline': {
      const cfg = {
        apiProvider: 'openai',
        openAiBaseUrl: openaiUrl,
        openAiApiKey: apiKey || `REPLACE_WITH_${preset.envKeyName}`,
        openAiModelId: primary,
        openAiModelInfo: {
          maxTokens: 16384,
          contextWindow: 131072,
          supportsImages: false,
          supportsPromptCache: true,
        },
        fastSubAgentModelId: fast,
      };
      return JSON.stringify(cfg, null, 2) + '\n';
    }

    default:
      throw new Error(`Unknown tool "${tool}". Supported: claude-code, codex, omp, opencode, cursor, cline`);
  }
}

export function estimateCost({
  turnsPerDay = 90,
  workdays = 22,
  flashPct = 70,
  cachePct = 75,
  flagshipId = 'deepseek-v4-pro',
  flashId = 'deepseek-v4.1-flash',
} = {}) {
  const flagship = MODELS.find((m) => m.id === flagshipId);
  const flash = MODELS.find((m) => m.id === flashId);
  if (!flagship) throw new Error(`Unknown flagship model "${flagshipId}". Run "list" to inspect all 16 models.`);
  if (!flash) throw new Error(`Unknown flash model "${flashId}". Run "list" to inspect all 16 models.`);

  const turns = Math.max(1, Number(turnsPerDay) || 90) * Math.max(1, Number(workdays) || 22);
  const fRatio = Math.min(100, Math.max(0, Number(flashPct))) / 100;
  const cRatio = Math.min(95, Math.max(0, Number(cachePct))) / 100;

  // Deterministic agent turn profile: 12K context input + 600 output tokens per turn
  const inputPerTurn = 12000;
  const outputPerTurn = 600;
  const calcModelUsd = (inRate, outRate, cacheRate, nTurns) => {
    const freshIn = (inputPerTurn * (1 - cRatio) * nTurns) / 1e6;
    const cachedIn = (inputPerTurn * cRatio * nTurns) / 1e6;
    const out = (outputPerTurn * nTurns) / 1e6;
    return freshIn * inRate + cachedIn * cacheRate + out * outRate;
  };

  // Baseline: Claude Sonnet 4 list pricing ($3.00 in / $15.00 out / $0.30 cache read)
  const baselineUsd = calcModelUsd(3.0, 15.0, 0.3, turns);
  const flashTurns = Math.round(turns * fRatio);
  const flagshipTurns = turns - flashTurns;
  const splitListUsd =
    calcModelUsd(flagship.list_in_usd_1m, flagship.list_out_usd_1m, flagship.list_cache_usd_1m, flagshipTurns) +
    calcModelUsd(flash.list_in_usd_1m, flash.list_out_usd_1m, flash.list_cache_usd_1m, flashTurns);
  const savingsUsd = Math.max(0, baselineUsd - splitListUsd);
  const savingsPct = baselineUsd > 0 ? (savingsUsd / baselineUsd) * 100 : 0;

  const isDeepSeekOnly = flagship.id.startsWith('deepseek-') && flash.id.startsWith('deepseek-');
  const recommendedPlan =
    splitListUsd <= 11
      ? 'Starter ($11/mo · 120k credits)'
      : isDeepSeekOnly && splitListUsd <= 26
        ? 'DeepSeek Coding Plan ($19/mo · 220k credits, flat 24/7)'
        : splitListUsd <= 36
          ? 'Standard ($31/mo · 360k credits, zero 5h cap)'
          : 'Max 10x ($117/mo · 1.4M credits, zero 5h cap)';

  return {
    monthlyTurns: turns,
    flagshipTurns,
    flashTurns,
    flagshipId: flagship.id,
    flashId: flash.id,
    cachePct: Math.round(cRatio * 100),
    baselineModel: 'claude-sonnet-4 ($3/$15/$0.30)',
    baselineMonthlyUsd: Number(baselineUsd.toFixed(2)),
    splitListMonthlyUsd: Number(splitListUsd.toFixed(2)),
    monthlySavingsUsd: Number(savingsUsd.toFixed(2)),
    savingsPct: Number(savingsPct.toFixed(1)),
    recommendedPlan,
  };
}

function cmdCost(flags) {
  const res = estimateCost({
    turnsPerDay: flags.turns !== undefined ? Number(flags.turns) : 90,
    workdays: flags.days !== undefined ? Number(flags.days) : 22,
    flashPct: flags['flash-pct'] !== undefined ? Number(flags['flash-pct']) : 70,
    cachePct: flags['cache-pct'] !== undefined ? Number(flags['cache-pct']) : 75,
    flagshipId: flags.flagship ? String(flags.flagship) : 'deepseek-v4-pro',
    flashId: flags.flash ? String(flags.flash) : 'deepseek-v4.1-flash',
  });
  if (flags.json) {
    console.log(JSON.stringify(res, null, 2));
    return;
  }
  console.log(`Monthly Coding-Agent Cost Estimate (${res.monthlyTurns.toLocaleString('en-US')} turns · ${res.cachePct}% prompt-cache hit)\n`);
  console.log('| Setup | Monthly API Estimate | Notes |');
  console.log('| :--- | ---: | :--- |');
  console.log(`| Baseline: ${res.baselineModel} | $${res.baselineMonthlyUsd.toFixed(2)} | Single flagship for all turns |`);
  console.log(`| Split: \`${res.flagshipId}\` (${res.flagshipTurns}) + \`${res.flashId}\` (${res.flashTurns}) | $${res.splitListMonthlyUsd.toFixed(2)} | Official list rates · saves $${res.monthlySavingsUsd.toFixed(2)}/mo (${res.savingsPct}%) |`);
  console.log(`\nSuggested hard-capped plan (HTTP 402 ceiling, zero 5h lockout): ${res.recommendedPlan}`);
  console.log('Interactive calculator & config generator: https://docs.useleadbrief.com/en/calculator?utm_source=github&utm_medium=cli_cost&utm_campaign=oss_starter');
  console.log('7-Day Free Trial (no card, 30 calls/day): https://www.useleadbrief.com/login?mode=register&lang=en&utm_source=github&utm_medium=cli_cost&utm_campaign=oss_starter');
}

function cmdSetup(flags) {
  const tool = flags.tool;
  if (!tool) {
    console.error('Error: --tool is required (claude-code | codex | omp | opencode | cursor | cline)');
    process.exit(1);
  }
  const output = generateConfig({
    tool: String(tool).toLowerCase(),
    provider: flags.provider ? String(flags.provider).toLowerCase() : 'zichuan',
    baseUrl: flags['base-url'] ? String(flags['base-url']) : undefined,
    model: flags.model ? String(flags.model) : undefined,
    fastModel: flags['fast-model'] ? String(flags['fast-model']) : undefined,
    apiKey: flags['api-key'] ? String(flags['api-key']) : undefined,
  });
  if (flags.out) {
    const target = path.resolve(String(flags.out));
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, output, 'utf8');
    console.log(`Wrote ${tool} config to ${target}`);
  } else {
    process.stdout.write(output);
  }
}

function safeHost(rawUrl) {
  try {
    return new URL(rawUrl).host;
  } catch {
    return String(rawUrl || '').replace(/https?:\/\//i, '').split('/')[0] || 'unknown';
  }
}

export async function benchmarkModel({ baseUrl, apiKey, model, prompt, maxTokens = 128, timeoutMs = 30000 }) {
  const url = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = performance.now();
  let ttftMs = null;
  let chunks = 0;
  let outputText = '';
  let usage = null;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        stream: true,
        stream_options: { include_usage: true },
        max_tokens: maxTokens,
        temperature: 0,
        messages: [{ role: 'user', content: prompt }],
      }),
      signal: controller.signal,
    });

    const retryAfter = res.headers.get('retry-after') || null;
    if (!res.ok) {
      const errBody = (await res.text()).slice(0, 160).replace(/\s+/g, ' ');
      return {
        model,
        ok: false,
        status: res.status,
        retryAfter,
        hardCap402: res.status === 402 && !retryAfter,
        error: errBody || `HTTP ${res.status}`,
      };
    }

    const reader = res.body?.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload);
            if (parsed.usage) usage = parsed.usage;
            const delta = parsed.choices?.[0]?.delta;
            const text = delta?.content || delta?.reasoning_content || '';
            if (text) {
              if (ttftMs === null) ttftMs = Math.round(performance.now() - startedAt);
              chunks++;
              outputText += text;
            }
          } catch {
            // Ignore partial or non-JSON SSE keepalive comments
          }
        }
      }
    }

    const totalMs = Math.round(performance.now() - startedAt);
    const promptTokens = usage?.prompt_tokens ?? null;
    const cachedTokens =
      usage?.prompt_tokens_details?.cached_tokens ??
      usage?.prompt_cache_hit_tokens ??
      null;
    const completionTokens = usage?.completion_tokens ?? Math.max(chunks, Math.ceil(outputText.length / 4));
    const genSec = Math.max((totalMs - (ttftMs ?? 0)) / 1000, 0.05);
    const tps = Number((completionTokens / genSec).toFixed(1));

    return {
      model,
      ok: true,
      status: 200,
      ttftMs: ttftMs ?? totalMs,
      totalMs,
      promptTokens,
      cachedTokens,
      completionTokens,
      tps,
      hasUsage: usage !== null,
      retryAfter,
      hardCap402: false,
    };
  } catch (err) {
    return {
      model,
      ok: false,
      status: 0,
      retryAfter: null,
      hardCap402: false,
      error: err?.name === 'AbortError' ? `Timeout (${timeoutMs}ms)` : String(err?.message || err),
    };
  } finally {
    clearTimeout(timer);
  }
}

function formatBenchMarkdown({ host, dateUtc, maxTokens, modelsCsv, results }) {
  const lines = [
    `### Chinese LLM Benchmark Card (${dateUtc})`,
    '',
    `- **Endpoint host**: \`${host}\``,
    `- **Max output tokens**: \`${maxTokens}\``,
    `- **Reproduce**: \`npx chinese-llm-coding-kit bench --base-url https://${host}/v1 --models ${modelsCsv} --markdown\``,
    '',
    '| Model | Status | TTFT | Total | Output | Speed | Prompt / Cache |',
    '| :--- | :--- | ---: | ---: | ---: | ---: | ---: |',
  ];
  for (const r of results) {
    if (r.ok) {
      const cacheInfo =
        r.promptTokens !== null
          ? `${r.promptTokens} / ${r.cachedTokens ?? 0}`
          : r.hasUsage
            ? 'reported'
            : 'missing usage';
      lines.push(
        `| \`${r.model}\` | OK (200) | ${r.ttftMs} ms | ${r.totalMs} ms | ${r.completionTokens} | ${r.tps} tok/s | ${cacheInfo} |`,
      );
    } else {
      const label = r.hardCap402
        ? 'HARD CAP (402, no Retry-After)'
        : `ERR (${r.status}${r.retryAfter ? `, Retry-After: ${r.retryAfter}` : ''})`;
      lines.push(`| \`${r.model}\` | ${label} | - | - | - | - | ${r.error} |`);
    }
  }
  lines.push('');
  lines.push('> Measured directly from local client via `chinese-llm-coding-kit` (API keys never printed).');
  return lines.join('\n');
}

async function cmdBench(flags) {
  const baseUrl = String(flags['base-url'] || process.env.OPENAI_BASE_URL || PROVIDERS.zichuan.openaiBaseUrl);
  const apiKey = String(flags['api-key'] || process.env.OPENAI_API_KEY || process.env.ZICHUAN_API_KEY || '');
  if (!apiKey) {
    console.error('Error: --api-key (or OPENAI_API_KEY / ZICHUAN_API_KEY) is required for bench.');
    process.exit(1);
  }
  const models = String(flags.models || 'deepseek-v4.1-flash,deepseek-v4-pro,kimi-k3.1-pro,glm-5.4')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const prompt = String(
    flags.prompt || 'Write a concise TypeScript debounce function with proper generics. Code only.',
  );
  const maxTokens = Number(flags['max-tokens'] || 128);
  const timeoutMs = Number(flags.timeout || 30000);
  const host = safeHost(baseUrl);
  const dateUtc = new Date().toISOString().slice(0, 10);

  const results = [];
  for (const model of models) {
    const r = await benchmarkModel({ baseUrl, apiKey, model, prompt, maxTokens, timeoutMs });
    results.push(r);
  }

  if (flags.json) {
    console.log(JSON.stringify({ host, dateUtc, maxTokens, results }, null, 2));
    return;
  }

  if (flags.markdown || flags.share) {
    console.log(formatBenchMarkdown({ host, dateUtc, maxTokens, modelsCsv: models.join(','), results }));
    return;
  }

  console.log(`Benchmarking ${models.length} model(s) against ${host} (max_tokens=${maxTokens})...\n`);
  console.log('| Model | Status | TTFT | Total | Output Tokens | Speed | Cache |');
  console.log('| :--- | :--- | ---: | ---: | ---: | ---: | ---: |');
  for (const r of results) {
    if (r.ok) {
      const cache = r.cachedTokens !== null ? `${r.cachedTokens}` : '-';
      console.log(`| \`${r.model}\` | OK (200) | ${r.ttftMs} ms | ${r.totalMs} ms | ${r.completionTokens} | ${r.tps} tok/s | ${cache} |`);
    } else {
      const label = r.hardCap402 ? '402 Hard Cap' : `ERR (${r.status})`;
      console.log(`| \`${r.model}\` | ${label} | - | - | - | ${r.error} | - |`);
    }
  }
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function classifyErrorSemantics(status, retryAfter, bodyText) {
  let errorCode = null;
  try {
    const parsed = JSON.parse(bodyText);
    errorCode = parsed?.error?.code || parsed?.error?.type || parsed?.code || null;
  } catch {
    errorCode = null;
  }
  if (status === 402 && !retryAfter) {
    return {
      status: 'pass',
      detail: `HTTP 402 without Retry-After (fail-fast hard cap${errorCode ? `, code=${errorCode}` : ''})`,
    };
  }
  if (status === 402 && retryAfter) {
    return {
      status: 'warn',
      detail: `HTTP 402 returned Retry-After: ${retryAfter} (coding agents may retry a hard budget cap)`,
    };
  }
  if (status === 429) {
    return {
      status: retryAfter ? 'pass' : 'warn',
      detail: retryAfter
        ? `HTTP 429 with Retry-After: ${retryAfter}${errorCode ? ` (code=${errorCode})` : ''}`
        : `HTTP 429 without Retry-After${errorCode ? ` (code=${errorCode})` : ''}`,
    };
  }
  return {
    status: 'warn',
    detail: `HTTP ${status}${retryAfter ? ` (Retry-After: ${retryAfter})` : ''}${errorCode ? ` code=${errorCode}` : ''}`,
  };
}

export async function runDoctor({
  baseUrl,
  anthropicBaseUrl,
  apiKey,
  model = 'deepseek-v4.1-flash',
  timeoutMs = 15000,
}) {
  const openaiBase = String(baseUrl || PROVIDERS.zichuan.openaiBaseUrl).replace(/\/+$/, '');
  const anthBase = String(anthropicBaseUrl || openaiBase.replace(/\/v1\/?$/, '')).replace(/\/+$/, '');
  const host = safeHost(openaiBase);
  const checks = [];
  const observedErrors = [];

  // 1. GET /models
  {
    const t0 = performance.now();
    try {
      const res = await fetchWithTimeout(
        `${openaiBase}/models`,
        { headers: { Authorization: `Bearer ${apiKey}` } },
        timeoutMs,
      );
      const latencyMs = Math.round(performance.now() - t0);
      const retryAfter = res.headers.get('retry-after') || null;
      const body = await res.text();
      if (res.ok) {
        let modelCount = null;
        try {
          const parsed = JSON.parse(body);
          modelCount = Array.isArray(parsed?.data) ? parsed.data.length : null;
        } catch {
          modelCount = null;
        }
        checks.push({
          id: 'models_endpoint',
          status: 'pass',
          httpStatus: res.status,
          latencyMs,
          detail: modelCount !== null ? `HTTP 200 (${modelCount} models listed)` : 'HTTP 200',
        });
      } else {
        observedErrors.push({ check: 'models_endpoint', status: res.status, retryAfter, body });
        checks.push({
          id: 'models_endpoint',
          status: 'fail',
          httpStatus: res.status,
          latencyMs,
          detail: `HTTP ${res.status}: ${body.slice(0, 120).replace(/\s+/g, ' ')}`,
        });
      }
    } catch (err) {
      checks.push({
        id: 'models_endpoint',
        status: 'fail',
        httpStatus: 0,
        latencyMs: Math.round(performance.now() - t0),
        detail: err?.name === 'AbortError' ? `Timeout (${timeoutMs}ms)` : String(err?.message || err),
      });
    }
  }

  // 2. OpenAI streaming SSE + include_usage check
  {
    const t0 = performance.now();
    try {
      const res = await fetchWithTimeout(
        `${openaiBase}/chat/completions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            stream: true,
            stream_options: { include_usage: true },
            max_tokens: 16,
            temperature: 0,
            messages: [{ role: 'user', content: 'Reply OK' }],
          }),
        },
        timeoutMs,
      );
      const latencyMs = Math.round(performance.now() - t0);
      const retryAfter = res.headers.get('retry-after') || null;
      if (!res.ok) {
        const body = await res.text();
        observedErrors.push({ check: 'openai_stream_usage', status: res.status, retryAfter, body });
        checks.push({
          id: 'openai_stream_usage',
          status: 'fail',
          httpStatus: res.status,
          latencyMs,
          detail: `HTTP ${res.status}: ${body.slice(0, 120).replace(/\s+/g, ' ')}`,
        });
      } else {
        const raw = await res.text();
        const hasDone = raw.includes('data:');
        let sawUsage = false;
        let sawCacheField = false;
        for (const line of raw.split('\n')) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const payload = trimmed.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload);
            if (parsed.usage) {
              sawUsage = true;
              if (
                parsed.usage.prompt_tokens_details?.cached_tokens !== undefined ||
                parsed.usage.prompt_cache_hit_tokens !== undefined
              ) {
                sawCacheField = true;
              }
            }
          } catch {
            // ignore non-JSON chunk
          }
        }
        if (hasDone && sawUsage) {
          checks.push({
            id: 'openai_stream_usage',
            status: 'pass',
            httpStatus: 200,
            latencyMs,
            detail: `SSE usage chunk present${sawCacheField ? ' (includes cached_tokens)' : ''}`,
          });
        } else if (hasDone) {
          checks.push({
            id: 'openai_stream_usage',
            status: 'warn',
            httpStatus: 200,
            latencyMs,
            detail: 'SSE streamed, but final usage chunk missing — gateways omitting usage risk blind max_tokens billing',
          });
        } else {
          checks.push({
            id: 'openai_stream_usage',
            status: 'fail',
            httpStatus: 200,
            latencyMs,
            detail: 'HTTP 200 returned without SSE data frames',
          });
        }
      }
    } catch (err) {
      checks.push({
        id: 'openai_stream_usage',
        status: 'fail',
        httpStatus: 0,
        latencyMs: Math.round(performance.now() - t0),
        detail: err?.name === 'AbortError' ? `Timeout (${timeoutMs}ms)` : String(err?.message || err),
      });
    }
  }

  // 3. Anthropic native /v1/messages SSE check (Claude Code compatibility)
  {
    const t0 = performance.now();
    try {
      const res = await fetchWithTimeout(
        `${anthBase}/v1/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'anthropic-version': '2023-06-01',
            'x-api-key': apiKey,
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            stream: true,
            max_tokens: 16,
            messages: [{ role: 'user', content: 'Reply OK' }],
          }),
        },
        timeoutMs,
      );
      const latencyMs = Math.round(performance.now() - t0);
      const retryAfter = res.headers.get('retry-after') || null;
      if (!res.ok) {
        const body = await res.text();
        observedErrors.push({ check: 'anthropic_messages', status: res.status, retryAfter, body });
        checks.push({
          id: 'anthropic_messages',
          status: 'fail',
          httpStatus: res.status,
          latencyMs,
          detail: `HTTP ${res.status}: ${body.slice(0, 120).replace(/\s+/g, ' ')}`,
        });
      } else {
        const raw = await res.text();
        const isAnthropicSse = raw.includes('message_start') || raw.includes('content_block_delta') || raw.includes('data:');
        checks.push({
          id: 'anthropic_messages',
          status: isAnthropicSse ? 'pass' : 'warn',
          httpStatus: 200,
          latencyMs,
          detail: isAnthropicSse
            ? 'Native Anthropic /v1/messages SSE ready (no local proxy needed for Claude Code)'
            : 'HTTP 200 returned without recognizable Anthropic SSE events',
        });
      }
    } catch (err) {
      checks.push({
        id: 'anthropic_messages',
        status: 'fail',
        httpStatus: 0,
        latencyMs: Math.round(performance.now() - t0),
        detail: err?.name === 'AbortError' ? `Timeout (${timeoutMs}ms)` : String(err?.message || err),
      });
    }
  }

  // 4. Error semantics (402 vs 429 + Retry-After)
  if (observedErrors.length > 0) {
    const sample = observedErrors[0];
    const classified = classifyErrorSemantics(sample.status, sample.retryAfter, sample.body);
    checks.push({
      id: 'error_semantics',
      status: classified.status,
      httpStatus: sample.status,
      latencyMs: 0,
      detail: `${sample.check}: ${classified.detail}`,
    });
  } else {
    checks.push({
      id: 'error_semantics',
      status: 'pass',
      httpStatus: 200,
      latencyMs: 0,
      detail: 'No 402/429 errors observed during probe (recommended: hard budget caps return HTTP 402 without Retry-After)',
    });
  }

  return {
    host,
    model,
    ok: checks.every((c) => c.status !== 'fail'),
    checks,
  };
}

async function cmdDoctor(flags) {
  const baseUrl = String(flags['base-url'] || process.env.OPENAI_BASE_URL || PROVIDERS.zichuan.openaiBaseUrl);
  const anthropicBaseUrl = flags['anthropic-base-url'] ? String(flags['anthropic-base-url']) : undefined;
  const apiKey = String(
    flags['api-key'] ||
      process.env.OPENAI_API_KEY ||
      process.env.ANTHROPIC_AUTH_TOKEN ||
      process.env.ZICHUAN_API_KEY ||
      '',
  );
  if (!apiKey) {
    console.error('Error: --api-key (or OPENAI_API_KEY / ANTHROPIC_AUTH_TOKEN / ZICHUAN_API_KEY) is required for doctor.');
    process.exit(1);
  }
  const model = String(flags.model || 'deepseek-v4.1-flash');
  const timeoutMs = Number(flags.timeout || 15000);

  const report = await runDoctor({ baseUrl, anthropicBaseUrl, apiKey, model, timeoutMs });
  if (flags.json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log(`Gateway Compatibility Doctor — ${report.host} (model=${report.model})\n`);
  console.log('| Check | Status | HTTP | Latency | Detail |');
  console.log('| :--- | :--- | ---: | ---: | :--- |');
  for (const c of report.checks) {
    console.log(`| \`${c.id}\` | ${c.status.toUpperCase()} | ${c.httpStatus || '-'} | ${c.latencyMs ? `${c.latencyMs} ms` : '-'} | ${c.detail} |`);
  }
  if (!report.ok) process.exitCode = 1;
}

export function runAudit({ cwd = process.cwd(), homeDir = os.homedir(), env = process.env } = {}) {
  const findings = [];
  const inspected = [];

  // 1. Inspect CLAUDE.md and AGENTS.md token overhead
  for (const filename of ['CLAUDE.md', 'AGENTS.md']) {
    const filePath = path.join(cwd, filename);
    if (!fs.existsSync(filePath)) continue;
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const estTokens = Math.ceil(content.length / 4);
      inspected.push({ file: filename, chars: content.length, estTokens });
      if (estTokens > 4000) {
        findings.push({
          severity: 'warn',
          id: `context_bloat_${filename.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
          summary: `${filename} is ~${estTokens.toLocaleString('en-US')} tokens (${content.length.toLocaleString('en-US')} chars) — above the 4,000-token threshold.`,
          recommendation: `Split deep reference docs out of ${filename} into linked files so coding agents do not pay for unused context on every turn.`,
        });
      }
    } catch {
      // skip unreadable files
    }
  }

  // 2. Inspect ~/.codex/config.toml for wire_api = "responses"
  const codexPath = path.join(homeDir, '.codex', 'config.toml');
  if (fs.existsSync(codexPath)) {
    try {
      const codexRaw = fs.readFileSync(codexPath, 'utf8');
      inspected.push({ file: '~/.codex/config.toml', present: true });
      const hasCustomProvider = /\[model_providers\./.test(codexRaw);
      const hasResponsesWire = /wire_api\s*=\s*["']responses["']/.test(codexRaw);
      if (hasCustomProvider && !hasResponsesWire) {
        findings.push({
          severity: 'warn',
          id: 'codex_missing_wire_api_responses',
          summary: '~/.codex/config.toml defines a custom provider without wire_api = "responses".',
          recommendation: 'Add `wire_api = "responses"` under your [model_providers.*] section or regenerate with `setup --tool codex`.',
        });
      }
    } catch {
      // skip unreadable config
    }
  }

  // 3. Inspect ~/.omp/agent/models.yml
  const ompPath = path.join(homeDir, '.omp', 'agent', 'models.yml');
  if (fs.existsSync(ompPath)) {
    inspected.push({ file: '~/.omp/agent/models.yml', present: true });
  }

  // 4. Inspect opencode.json in cwd or ~/.config/opencode/opencode.json
  for (const [label, ocPath] of [
    ['opencode.json', path.join(cwd, 'opencode.json')],
    ['~/.config/opencode/opencode.json', path.join(homeDir, '.config', 'opencode', 'opencode.json')],
  ]) {
    if (!fs.existsSync(ocPath)) continue;
    try {
      const raw = JSON.parse(fs.readFileSync(ocPath, 'utf8'));
      inspected.push({ file: label, present: true });
      if (raw?.model && !raw?.small_model) {
        findings.push({
          severity: 'warn',
          id: 'opencode_missing_small_model',
          summary: `${label} sets "model" without a fast "small_model" tier.`,
          recommendation: 'Set "small_model" to a Flash-tier model (e.g. deepseek-v4.1-flash) to avoid paying flagship rates for titles, grep, and quick edits.',
        });
      }
    } catch {
      findings.push({
        severity: 'warn',
        id: 'opencode_invalid_json',
        summary: `${label} could not be parsed as valid JSON.`,
        recommendation: 'Fix JSON syntax or regenerate with `setup --tool opencode`.',
      });
    }
  }

  // 5. Inspect Claude Code dual-tier routing env vars
  if (env.ANTHROPIC_BASE_URL && !env.ANTHROPIC_SMALL_FAST_MODEL) {
    findings.push({
      severity: 'warn',
      id: 'claude_code_missing_fast_model',
      summary: 'ANTHROPIC_BASE_URL is set without ANTHROPIC_SMALL_FAST_MODEL.',
      recommendation: 'Export ANTHROPIC_SMALL_FAST_MODEL (e.g. deepseek-v4.1-flash) so sub-agent/title/compact calls stay off flagship pricing.',
    });
  }

  const totalPromptOverheadTokens = inspected
    .filter((i) => typeof i.estTokens === 'number')
    .reduce((sum, i) => sum + i.estTokens, 0);

  return {
    cwd,
    totalPromptOverheadTokens,
    inspected,
    findings,
    clean: findings.length === 0,
  };
}

function cmdAudit(flags) {
  const cwd = flags.cwd ? path.resolve(String(flags.cwd)) : process.cwd();
  const report = runAudit({ cwd });
  if (flags.json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log(`Offline Coding-Agent Audit — ${report.cwd}\n`);
  if (report.inspected.length > 0) {
    console.log('Inspected files:');
    for (const item of report.inspected) {
      if (typeof item.estTokens === 'number') {
        console.log(`  - ${item.file}: ~${item.estTokens.toLocaleString('en-US')} tokens (${item.chars.toLocaleString('en-US')} chars)`);
      } else {
        console.log(`  - ${item.file}: detected`);
      }
    }
    console.log('');
  } else {
    console.log('No CLAUDE.md, AGENTS.md, Codex, Oh My Pi, or OpenCode configs detected in this scope.\n');
  }

  if (report.clean) {
    console.log('Result: CLEAN — no token-overhead or routing pitfalls detected.');
    return;
  }

  console.log(`Findings (${report.findings.length}):`);
  for (const f of report.findings) {
    console.log(`  [${f.severity.toUpperCase()}] ${f.summary}`);
    console.log(`         Fix: ${f.recommendation}`);
  }
}

let isMain = false;
if (process.argv[1]) {
  try {
    isMain = fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    isMain = path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}
if (isMain) {
  const [sub, ...rest] = process.argv.slice(2);
  const { flags } = parseFlags(rest);
  if (!sub || sub === 'help' || sub === '--help' || sub === '-h') {
    printHelp();
  } else if (sub === 'list') {
    cmdList(flags);
  } else if (sub === 'audit') {
    cmdAudit(flags);
  } else if (sub === 'doctor') {
    await cmdDoctor(flags);
  } else if (sub === 'setup') {
    cmdSetup(flags);
  } else if (sub === 'cost') {
    cmdCost(flags);
  } else if (sub === 'bench') {
    await cmdBench(flags);
  } else {
    console.error(`Unknown command: ${sub}\n`);
    printHelp();
    process.exit(1);
  }
}

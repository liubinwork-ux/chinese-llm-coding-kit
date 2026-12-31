#!/usr/bin/env node
/**
 * chinese-llm-coding-kit CLI (zero external dependencies, Node 18+)
 * Commands:
 *   list [--tier flagship|fast|coding] [--json]
 *   setup --tool claude-code|codex|omp|opencode|cursor|cline [--provider zichuan|deepseek|moonshot|dashscope|zhipu|custom] [--base-url URL] [--model MODEL] [--fast-model MODEL] [--api-key KEY] [--out PATH]
 *   cost [--turns 90] [--days 22] [--flash-pct 70] [--cache-pct 75] [--flagship deepseek-v4-pro] [--flash deepseek-v4.1-flash] [--json]
 *   bench --base-url URL --api-key KEY [--models m1,m2,...] [--prompt "..."] [--max-tokens 128] [--timeout 30000]
 */
import fs from 'node:fs';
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
  console.log(`chinese-llm-coding-kit v1.1.0 — Zero-dependency CLI for 16 Top Chinese LLMs

Usage:
  chinese-llm-kit list [--tier flagship|fast|coding] [--json]
  chinese-llm-kit setup --tool <claude-code|codex|omp|opencode|cursor|cline> [options]
  chinese-llm-kit cost [--turns 90] [--days 22] [--flash-pct 70] [--cache-pct 75] [--flagship deepseek-v4-pro] [--flash deepseek-v4.1-flash] [--json]
  chinese-llm-kit bench --base-url <URL> --api-key <KEY> [options]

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

Examples:
  npx chinese-llm-coding-kit list --tier flagship
  npx chinese-llm-coding-kit setup --tool claude-code --provider zichuan
  npx chinese-llm-coding-kit setup --tool codex --provider zichuan --out ~/.codex/config.toml
  npx chinese-llm-coding-kit setup --tool omp --provider zichuan --out ~/.omp/agent/models.yml
  npx chinese-llm-coding-kit cost --turns 120 --flash-pct 75 --cache-pct 80
  npx chinese-llm-coding-kit bench --base-url https://api.useleadbrief.com/v1 --api-key "$ZICHUAN_API_KEY"

Need a key? 7-Day Free Trial (no card, 30 calls/day · 32K ctx):
  https://www.useleadbrief.com/login?mode=register&lang=en&utm_source=github&utm_medium=cli_help&utm_campaign=oss_starter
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

    if (!res.ok) {
      const errBody = (await res.text()).slice(0, 160).replace(/\s+/g, ' ');
      return {
        model,
        ok: false,
        status: res.status,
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
    const completionTokens = usage?.completion_tokens ?? Math.max(chunks, Math.ceil(outputText.length / 4));
    const genSec = Math.max((totalMs - (ttftMs ?? 0)) / 1000, 0.05);
    const tps = Number((completionTokens / genSec).toFixed(1));

    return {
      model,
      ok: true,
      status: 200,
      ttftMs: ttftMs ?? totalMs,
      totalMs,
      completionTokens,
      tps,
    };
  } catch (err) {
    return {
      model,
      ok: false,
      status: 0,
      error: err?.name === 'AbortError' ? `Timeout (${timeoutMs}ms)` : String(err?.message || err),
    };
  } finally {
    clearTimeout(timer);
  }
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

  console.log(`Benchmarking ${models.length} model(s) against ${baseUrl} (max_tokens=${maxTokens})...\n`);
  const results = [];
  for (const model of models) {
    const r = await benchmarkModel({ baseUrl, apiKey, model, prompt, maxTokens, timeoutMs });
    results.push(r);
  }

  console.log('| Model | Status | TTFT | Total | Output Tokens | Speed |');
  console.log('| :--- | :--- | ---: | ---: | ---: | ---: |');
  for (const r of results) {
    if (r.ok) {
      console.log(`| \`${r.model}\` | OK (200) | ${r.ttftMs} ms | ${r.totalMs} ms | ${r.completionTokens} | ${r.tps} tok/s |`);
    } else {
      console.log(`| \`${r.model}\` | ERR (${r.status}) | - | - | - | ${r.error} |`);
    }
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

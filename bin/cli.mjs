#!/usr/bin/env node
/**
 * chinese-llm-coding-kit CLI (zero external dependencies, Node 18+)
 * Commands:
 *   list [--tier flagship|fast|coding] [--json]
 *   setup --tool claude-code|opencode|cursor|cline [--provider zichuan|deepseek|moonshot|dashscope|zhipu|custom] [--base-url URL] [--model MODEL] [--fast-model MODEL] [--api-key KEY] [--out PATH]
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
  console.log(`chinese-llm-coding-kit v1.0.2 — Zero-dependency CLI for 16 Top Chinese LLMs

Usage:
  chinese-llm-kit list [--tier flagship|fast|coding] [--json]
  chinese-llm-kit setup --tool <claude-code|omp|opencode|cursor|cline> [options]
  chinese-llm-kit bench --base-url <URL> --api-key <KEY> [options]

Setup options:
  --tool <name>        Target coding tool: claude-code, omp, opencode, cursor, cline
  --provider <name>    Provider preset: zichuan (default), deepseek, moonshot, dashscope, zhipu, custom
  --base-url <url>     Override API base URL
  --model <id>         Primary flagship model ID (default: provider preset)
  --fast-model <id>    Fast sub-agent model ID (default: provider preset)
  --api-key <key>      API key placeholder or value (default: $PROVIDER_KEY env ref)
  --out <path>         Write generated config to file instead of stdout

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
  npx chinese-llm-coding-kit setup --tool omp --provider zichuan --out ~/.omp/agent/models.yml
  npx chinese-llm-coding-kit setup --tool opencode --provider zichuan --out opencode.json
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
      throw new Error(`Unknown tool "${tool}". Supported: claude-code, omp, opencode, cursor, cline`);
  }
}

function cmdSetup(flags) {
  const tool = flags.tool;
  if (!tool) {
    console.error('Error: --tool is required (claude-code | omp | opencode | cursor | cline)');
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
  } else if (sub === 'bench') {
    await cmdBench(flags);
  } else {
    console.error(`Unknown command: ${sub}\n`);
    printHelp();
    process.exit(1);
  }
}

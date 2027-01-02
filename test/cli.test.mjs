import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { generateConfig, benchmarkModel, estimateCost, runDoctor, runAudit } from '../bin/cli.mjs';

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.join(__dirname, '..', 'bin', 'cli.mjs');
const SKILL_MD = path.join(__dirname, '..', 'skills', 'chinese-llm-coding-kit', 'SKILL.md');

test('SKILL.md follows Agent Skills open spec and leaks zero internal fields', () => {
  assert.equal(fs.existsSync(SKILL_MD), true, 'skills/chinese-llm-coding-kit/SKILL.md must exist');
  const content = fs.readFileSync(SKILL_MD, 'utf8');
  assert.match(content, /^---\nname:\s*chinese-llm-coding-kit\ndescription:\s*"[^"]+"\nlicense:\s*MIT\n---/);
  assert.match(content, /\/api\/payment\/guest-checkout/);
  assert.equal(content.includes('credit_multiplier'), false, 'must not expose internal credit_multiplier');
});

test('list outputs all 16 active Chinese models in JSON', () => {
  const out = execFileSync(process.execPath, [CLI, 'list', '--json'], { encoding: 'utf8' });
  const list = JSON.parse(out);
  assert.equal(list.length, 16);
  assert.ok(list.some((m) => m.id === 'deepseek-v4.1-flash'));
  assert.ok(list.some((m) => m.id === 'kimi-k3.1-pro'));
  assert.ok(list.some((m) => m.id === 'qwen4-max'));
  assert.ok(list.some((m) => m.id === 'glm-5.4'));
  assert.ok(list.some((m) => m.id === 'minimax-m4'));
});

test('CLI works when invoked via node_modules/.bin symlink and package.json includes data & templates', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  assert.ok(pkg.files.includes('data'), 'package.json files must include data/');
  assert.ok(pkg.files.includes('templates'), 'package.json files must include templates/');

  const tmpDir = fs.mkdtempSync(path.join(path.dirname(__dirname), '.tmp-bin-test-'));
  try {
    const symlinkPath = path.join(tmpDir, 'chinese-llm-coding-kit');
    fs.symlinkSync(CLI, symlinkPath);
    const out = execFileSync(process.execPath, [symlinkPath, 'list', '--json'], { encoding: 'utf8' });
    assert.equal(JSON.parse(out).length, 16);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('setup generates valid configs for claude-code, codex, omp, opencode, cursor, and cline', () => {
  const cc = generateConfig({ tool: 'claude-code', provider: 'zichuan' });
  assert.match(cc, /ANTHROPIC_BASE_URL="https:\/\/api\.useleadbrief\.com"/);
  assert.match(cc, /ANTHROPIC_MODEL="deepseek-v4-pro"/);
  assert.match(cc, /ANTHROPIC_SMALL_FAST_MODEL="deepseek-v4\.1-flash"/);

  const codex = generateConfig({ tool: 'codex', provider: 'zichuan' });
  assert.match(codex, /model_provider = "zichuan"/);
  assert.match(codex, /base_url = "https:\/\/api\.useleadbrief\.com\/v1"/);
  assert.match(codex, /wire_api = "responses"/);

  const oc = JSON.parse(generateConfig({ tool: 'opencode', provider: 'zichuan' }));
  assert.equal(oc.provider.zichuan.options.baseURL, 'https://api.useleadbrief.com/v1');
  assert.equal(Object.keys(oc.provider.zichuan.models).length, 16);

  const cur = JSON.parse(generateConfig({ tool: 'cursor', provider: 'deepseek' }));
  assert.equal(cur.overrideOpenAIBaseURL, 'https://api.deepseek.com/v1');

  const cline = JSON.parse(generateConfig({ tool: 'cline', provider: 'custom', baseUrl: 'https://example.test/v1', model: 'glm-5.4' }));
  assert.equal(cline.openAiBaseUrl, 'https://example.test/v1');
  assert.equal(cline.openAiModelId, 'glm-5.4');

  const omp = generateConfig({ tool: 'omp', provider: 'zichuan' });
  assert.match(omp, /baseUrl: https:\/\/api\.useleadbrief\.com\/v1/);
  assert.match(omp, /apiKey: ZICHUAN_API_KEY/);
  assert.match(omp, /api: openai-completions/);
  assert.match(omp, /- id: deepseek-v4\.1-flash/);
});

test('cost estimator computes positive savings and supports CLI --json output', () => {
  const est = estimateCost({ turnsPerDay: 90, workdays: 22, flashPct: 70, cachePct: 75 });
  assert.equal(est.monthlyTurns, 1980);
  assert.ok(est.baselineMonthlyUsd > est.splitListMonthlyUsd);
  assert.ok(est.savingsPct > 50);

  const cliOut = execFileSync(process.execPath, [CLI, 'cost', '--turns', '300', '--json'], { encoding: 'utf8' });
  const parsed = JSON.parse(cliOut);
  assert.equal(parsed.monthlyTurns, 6600);
  assert.equal(parsed.flagshipId, 'deepseek-v4-pro');
  assert.ok(parsed.recommendedPlan.includes('DeepSeek Coding Plan'));
});

test('benchmarkModel parses streaming SSE, cache usage, and 402 hard cap; bench --markdown never leaks key', async () => {
  const secretKey = 'sk-super-secret-never-print';
  const server = http.createServer((req, res) => {
    assert.equal(req.headers.authorization, `Bearer ${secretKey}`);
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      const parsed = JSON.parse(body || '{}');
      if (parsed.model === 'capped-model') {
        res.writeHead(402, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: { code: 'virtual_key_budget_exceeded', message: 'Budget cap reached' } }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/event-stream' });
      res.write('data: {"choices":[{"delta":{"content":"function "}}]}\n\n');
      res.write('data: {"choices":[{"delta":{"content":"debounce() {}"}}]}\n\n');
      res.write('data: {"choices":[],"usage":{"prompt_tokens":120,"completion_tokens":16,"prompt_tokens_details":{"cached_tokens":96}}}\n\n');
      res.write('data: [DONE]\n\n');
      res.end();
    });
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const baseUrl = `http://127.0.0.1:${port}/v1`;
    const okRes = await benchmarkModel({
      baseUrl,
      apiKey: secretKey,
      model: 'deepseek-v4.1-flash',
      prompt: 'hi',
    });
    assert.equal(okRes.ok, true);
    assert.equal(okRes.status, 200);
    assert.equal(okRes.promptTokens, 120);
    assert.equal(okRes.cachedTokens, 96);
    assert.equal(okRes.completionTokens, 16);
    assert.ok(okRes.tps > 0);

    const capRes = await benchmarkModel({
      baseUrl,
      apiKey: secretKey,
      model: 'capped-model',
      prompt: 'hi',
    });
    assert.equal(capRes.ok, false);
    assert.equal(capRes.status, 402);
    assert.equal(capRes.retryAfter, null);
    assert.equal(capRes.hardCap402, true);

    const { stdout: mdOut } = await execFileAsync(
      process.execPath,
      [CLI, 'bench', '--base-url', baseUrl, '--api-key', secretKey, '--models', 'deepseek-v4.1-flash,capped-model', '--markdown'],
      { encoding: 'utf8' },
    );
    assert.ok(mdOut.includes('### Chinese LLM Benchmark Card'));
    assert.ok(mdOut.includes('120 / 96'));
    assert.ok(mdOut.includes('HARD CAP (402, no Retry-After)'));
    assert.equal(mdOut.includes(secretKey), false, 'API key must never appear in markdown card');

    const { stdout: jsonOut } = await execFileAsync(
      process.execPath,
      [CLI, 'bench', '--base-url', baseUrl, '--api-key', secretKey, '--models', 'deepseek-v4.1-flash', '--json'],
      { encoding: 'utf8' },
    );
    const parsedJson = JSON.parse(jsonOut);
    assert.equal(parsedJson.results[0].cachedTokens, 96);
    assert.equal(jsonOut.includes(secretKey), false, 'API key must never appear in JSON output');
  } finally {
    server.close();
  }
});

test('runDoctor verifies models, OpenAI SSE usage, Anthropic /v1/messages, and warns when usage chunk is missing', async () => {
  let omitUsage = false;
  const server = http.createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/v1/models') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ data: [{ id: 'deepseek-v4.1-flash' }, { id: 'deepseek-v4-pro' }] }));
      return;
    }
    if (req.method === 'POST' && req.url === '/v1/chat/completions') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream' });
      res.write('data: {"choices":[{"delta":{"content":"OK"}}]}\n\n');
      if (!omitUsage) {
        res.write('data: {"choices":[],"usage":{"prompt_tokens":10,"completion_tokens":1,"prompt_tokens_details":{"cached_tokens":4}}}\n\n');
      }
      res.write('data: [DONE]\n\n');
      res.end();
      return;
    }
    if (req.method === 'POST' && req.url === '/v1/messages') {
      assert.equal(req.headers['anthropic-version'], '2023-06-01');
      res.writeHead(200, { 'Content-Type': 'text/event-stream' });
      res.write('event: message_start\ndata: {"type":"message_start","message":{"id":"msg_1"}}\n\n');
      res.write('event: content_block_delta\ndata: {"type":"content_block_delta","delta":{"text":"OK"}}\n\n');
      res.end();
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const baseUrl = `http://127.0.0.1:${port}/v1`;
    const passReport = await runDoctor({ baseUrl, apiKey: 'test-key' });
    assert.equal(passReport.ok, true);
    assert.equal(passReport.checks.find((c) => c.id === 'models_endpoint').status, 'pass');
    assert.equal(passReport.checks.find((c) => c.id === 'openai_stream_usage').status, 'pass');
    assert.equal(passReport.checks.find((c) => c.id === 'anthropic_messages').status, 'pass');

    omitUsage = true;
    const warnReport = await runDoctor({ baseUrl, apiKey: 'test-key' });
    assert.equal(warnReport.ok, true);
    assert.equal(warnReport.checks.find((c) => c.id === 'openai_stream_usage').status, 'warn');
  } finally {
    server.close();
  }
});

test('runAudit flags oversized CLAUDE.md, legacy Codex config, and missing small_model offline', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'zc-audit-'));
  const tmpHome = path.join(tmpRoot, 'home');
  const tmpCwd = path.join(tmpRoot, 'proj');
  try {
    fs.mkdirSync(path.join(tmpHome, '.codex'), { recursive: true });
    fs.mkdirSync(tmpCwd, { recursive: true });
    fs.writeFileSync(path.join(tmpCwd, 'CLAUDE.md'), 'x'.repeat(17000));
    fs.writeFileSync(
      path.join(tmpHome, '.codex', 'config.toml'),
      'model_provider = "custom"\n[model_providers.custom]\nbase_url = "https://example.test/v1"\n',
    );
    fs.writeFileSync(path.join(tmpCwd, 'opencode.json'), JSON.stringify({ model: 'custom/deepseek-v4-pro' }));

    const report = runAudit({
      cwd: tmpCwd,
      homeDir: tmpHome,
      env: { ANTHROPIC_BASE_URL: 'https://example.test' },
    });
    assert.equal(report.clean, false);
    const ids = new Set(report.findings.map((f) => f.id));
    assert.ok(ids.has('context_bloat_claude_md'));
    assert.ok(ids.has('codex_missing_wire_api_responses'));
    assert.ok(ids.has('opencode_missing_small_model'));
    assert.ok(ids.has('claude_code_missing_fast_model'));

    const cliOut = execFileSync(process.execPath, [CLI, 'audit', '--cwd', tmpCwd, '--json'], { encoding: 'utf8' });
    const parsed = JSON.parse(cliOut);
    assert.equal(parsed.cwd, tmpCwd);
    assert.ok(parsed.findings.some((f) => f.id === 'context_bloat_claude_md'));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

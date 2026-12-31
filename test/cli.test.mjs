import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateConfig, benchmarkModel, estimateCost } from '../bin/cli.mjs';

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

test('benchmarkModel parses streaming SSE and computes TTFT and tokens/s', async () => {
  const server = http.createServer((req, res) => {
    assert.equal(req.url, '/v1/chat/completions');
    assert.equal(req.headers.authorization, 'Bearer test-key');
    res.writeHead(200, { 'Content-Type': 'text/event-stream' });
    res.write('data: {"choices":[{"delta":{"content":"function "}}]}\n\n');
    res.write('data: {"choices":[{"delta":{"content":"debounce() {}"}}]}\n\n');
    res.write('data: {"choices":[],"usage":{"prompt_tokens":12,"completion_tokens":16}}\n\n');
    res.write('data: [DONE]\n\n');
    res.end();
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const res = await benchmarkModel({
      baseUrl: `http://127.0.0.1:${port}/v1`,
      apiKey: 'test-key',
      model: 'deepseek-v4.1-flash',
      prompt: 'hi',
    });
    assert.equal(res.ok, true);
    assert.equal(res.status, 200);
    assert.equal(res.completionTokens, 16);
    assert.ok(res.ttftMs >= 0);
    assert.ok(res.tps > 0);
  } finally {
    server.close();
  }
});

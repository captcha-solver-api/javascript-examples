import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { after, test } from 'node:test';
import { Tasks, __version__ } from '@captcha-solver-api/javascript-sdk';
import {
  loadCases,
  solutionFor,
  validateBalance,
  validateManifest,
  validateSolution
} from './contracts.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cases = loadCases(root);
const unique = [...new Map(cases.map((item) => [item.file, item])).values()];
const temporary = mkdtempSync(resolve(tmpdir(), 'js-examples-test-'));
const sandbox = resolve(temporary, 'repo with spaces');
for (const name of ['examples', 'assets', 'node_modules', 'package.json'])
  cpSync(resolve(root, name), resolve(sandbox, name), { recursive: true });
const poisoned = 'CAPTCHA_API_KEY=POISONED_DOTENV_KEY\n';
writeFileSync(resolve(sandbox, '.env'), poisoned);
after(() => {
  const inside = relative(resolve(tmpdir()), resolve(temporary));
  assert(inside && !inside.startsWith('..') && basename(temporary).startsWith('js-examples-test-'));
  rmSync(temporary, { recursive: true, force: true });
});

function run(fixture, failure = '', preload = resolve(root, 'tests/fake-transport.mjs')) {
  const env = {};
  for (const key of ['PATH', 'Path', 'SystemRoot', 'WINDIR', 'TEMP', 'TMP', 'HOME'])
    if (process.env[key] !== undefined) env[key] = process.env[key];
  Object.assign(env, fixture.env, {
    EXAMPLE_FIXTURE: JSON.stringify(fixture),
    EXAMPLE_ROOT: sandbox,
    EXAMPLE_TRACE: resolve(temporary, 'trace.json'),
    EXAMPLE_FAILURE: failure
  });
  rmSync(env.EXAMPLE_TRACE, { force: true });
  const result = spawnSync(
    process.execPath,
    ['--import', pathToFileURL(preload).href, resolve(sandbox, 'examples', fixture.file)],
    {
      cwd: temporary,
      env,
      encoding: 'utf8',
      timeout: 15000,
      maxBuffer: 4 * 1024 * 1024
    }
  );
  assert.ifError(result.error);
  assert(existsSync(env.EXAMPLE_TRACE), 'Test preload did not produce a fresh trace');
  const trace = JSON.parse(readFileSync(env.EXAMPLE_TRACE, 'utf8'));
  return { ...result, trace };
}

function success(fixture) {
  const result = run(fixture);
  assert.equal(result.status, 0, result.stderr);
  const endpoints = result.trace.requests.map((item) => item.endpoint);
  assert.deepEqual(
    endpoints,
    fixture.endpoint === 'getBalance'
      ? ['getBalance']
      : ['createTask', 'getTaskResult', 'getTaskResult']
  );
  assert.equal(result.trace.prints.length, 1);
  const value = JSON.parse(result.trace.prints[0][0]);
  assert.deepEqual(JSON.parse(result.stdout), value);
  if (fixture.endpoint === 'getBalance') {
    validateBalance(value);
    assert.equal(value, 12.34);
  } else {
    validateSolution(value, fixture.task);
    assert.deepEqual(value, solutionFor(fixture.task));
  }
  for (const request of result.trace.requests)
    assert.equal(request.headers['x-sdk'], 'javascript-sdk/' + __version__);
  assert(!JSON.stringify(result.trace.debug).includes('PRIVATE_API_KEY'));
  if (fixture.clientSettings.debug)
    assert(result.trace.debug.some((line) => line.includes('SOLVE SUMMARY')));
  return result;
}

for (const fixture of cases) test('request contract: ' + fixture.name, () => success(fixture));

test('every public SDK task class has a standalone example', () => {
  const classes = Object.keys(Tasks).filter((name) => !['BaseTask', 'GenericTask'].includes(name));
  assert.deepEqual(
    [...new Set(cases.map((item) => item.sdkClass).filter(Boolean))].sort(),
    classes.sort()
  );
});

test('missing API key fails before transport in every example', () => {
  for (const fixture of unique) {
    const changed = structuredClone(fixture);
    changed.env.CAPTCHA_API_KEY = '';
    const result = run(changed);
    assert.notEqual(result.status, 0, fixture.file);
    assert.deepEqual(result.trace.requests, []);
  }
});

test('a failed preload cannot reuse a previous execution trace', () => {
  writeFileSync(resolve(temporary, 'trace.json'), JSON.stringify({ requests: [], prints: [] }));
  assert.throws(() => run(cases[0], '', resolve(temporary, 'missing-preload.mjs')), /fresh trace/);
});

test('SDK errors propagate without creating replacement tasks', () => {
  for (const name of ['recaptcha_v2', 'friendly_captcha', 'image_to_text_math', 'balance']) {
    const fixture = cases.find((item) => item.name === name);
    for (const failure of ['api', 'http', 'network', 'timeout', 'json']) {
      const result = run(fixture, failure);
      assert.notEqual(result.status, 0, failure);
      assert.deepEqual(
        result.trace.requests.map((item) => item.endpoint),
        [fixture.endpoint === 'getBalance' ? 'getBalance' : 'createTask']
      );
      assert.deepEqual(result.trace.prints, []);
      if (fixture.endpoint === 'getBalance') continue;
      const poll = run(fixture, 'poll-' + failure);
      assert.notEqual(poll.status, 0, failure);
      assert.deepEqual(
        poll.trace.requests.map((item) => item.endpoint),
        ['createTask', 'getTaskResult']
      );
      assert(poll.trace.requests.slice(1).every((item) => item.payload.taskId === 123));
      assert.deepEqual(poll.trace.prints, []);
    }
  }
});

test('Friendly Captcha script URLs are independently optional in all four variants', () => {
  for (const original of unique.filter((item) => item.file.startsWith('friendly/'))) {
    for (const selected of [
      [],
      ['moduleScript'],
      ['nomoduleScript'],
      ['moduleScript', 'nomoduleScript']
    ]) {
      const fixture = structuredClone(original);
      for (const [field, suffix] of [
        ['moduleScript', 'MODULE_SCRIPT'],
        ['nomoduleScript', 'NOMODULE_SCRIPT']
      ]) {
        const key = 'FRIENDLY_CAPTCHA_' + fixture.task.version.toUpperCase() + '_' + suffix;
        delete fixture.task[field];
        delete fixture.env[key];
        if (selected.includes(field)) {
          fixture.env[key] = 'https://example.org/' + field + '.js?quoted="value"&x=1';
          fixture.task[field] = fixture.env[key];
        }
      }
      success(fixture);
    }
  }
});

test('proxy authentication can be included or omitted', () => {
  for (const original of unique.filter((item) => item.task?.proxyAddress)) {
    const fixture = structuredClone(original);
    for (const [field, key] of [
      ['proxyLogin', 'PROXY_LOGIN'],
      ['proxyPassword', 'PROXY_PASSWORD']
    ]) {
      fixture.env[key] = '';
      delete fixture.task[field];
    }
    success(fixture);
  }
});

test('image paths support absolute overrides and missing files stop before transport', () => {
  for (const original of unique.filter((item) => item.assets)) {
    const source = readFileSync(resolve(root, 'examples', original.file), 'utf8');
    const variables = [
      ...source.matchAll(/process\.env\.([A-Z_0-9]*(?:IMAGE|INSTRUCTIONS))\b/g)
    ].map((match) => match[1]);
    const assets = Object.values(original.assets);
    assert.equal(variables.length, assets.length);
    const absolute = structuredClone(original);
    variables.forEach((key, index) => {
      absolute.env[key] = resolve(sandbox, 'assets', assets[index]);
    });
    success(absolute);
    for (const key of variables) {
      const missing = structuredClone(original);
      missing.env[key] = 'assets/no such image.png';
      const result = run(missing);
      assert.notEqual(result.status, 0);
      assert.deepEqual(result.trace.requests, []);
    }
  }
});

test('repository dotenv fills missing values without overriding the environment', () => {
  const fixture = structuredClone(cases.find((item) => item.name === 'recaptcha_v2'));
  delete fixture.env.CAPTCHA_API_KEY;
  delete fixture.env.RECAPTCHA_V2_TARGET_URL;
  writeFileSync(
    resolve(sandbox, '.env'),
    'CAPTCHA_API_KEY=PRIVATE_API_KEY\nRECAPTCHA_V2_TARGET_URL=https://example.org/authorized\n'
  );
  try {
    success(fixture);
  } finally {
    writeFileSync(resolve(sandbox, '.env'), poisoned);
  }
});

test('illustrative solution comments have the correct SDK shape', () => {
  for (const fixture of unique) {
    const source = readFileSync(resolve(root, 'examples', fixture.file), 'utf8');
    if (fixture.endpoint === 'getBalance')
      validateBalance(JSON.parse(source.match(/Example balance: (\S+)/)[1]));
    else {
      const lines = source
        .slice(source.indexOf('// Example SDK solution;'))
        .split(/\r?\n/)
        .slice(1);
      const json = [];
      for (const line of lines) {
        if (!line.startsWith('// ')) break;
        json.push(line.slice(3));
      }
      validateSolution(JSON.parse(json.join('\n')), fixture.task);
    }
  }
});

test('all reference image bytes match the source manifest', () => {
  validateManifest(readFileSync(resolve(root, 'tests/fixtures/assets.sha256'), 'utf8'), root);
});

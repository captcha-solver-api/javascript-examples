import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import {
  loadCases,
  validateBalance,
  validateCases,
  validateManifest,
  validateSolution
} from './contracts.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cases = loadCases(root);
test('empty, duplicate and incomplete fixture sets are rejected before execution', () => {
  for (const value of [
    [],
    {},
    null,
    [null],
    [...cases, cases[0]],
    cases.filter((item) => item.file !== cases[0].file)
  ])
    assert.throws(() => validateCases(value, root));
});
test('malformed fixture fields and unsafe paths are rejected', () => {
  const invalid = {
    name: ['', null],
    file: ['../README.md', '/tmp/test.js', 'C:/test.js', 'missing.js'],
    env: [{}, { CAPTCHA_API_KEY: 'REAL_KEY' }],
    task: [null, { type: 'UnknownTask' }],
    endpoint: ['unknown'],
    assets: [{ body: '../README.md' }, []],
    languagePool: ['fr'],
    clientSettings: [{ unknown: true }]
  };
  for (const [field, values] of Object.entries(invalid))
    for (const value of values) {
      const changed = structuredClone(cases);
      changed[0][field] = value;
      assert.throws(() => validateCases(changed, root));
    }
});
test('empty or invalid token/text solutions are rejected', () => {
  for (const [type, field] of [
    ['FriendlyCaptchaTaskProxyless', 'token'],
    ['RecaptchaV2Task', 'gRecaptchaResponse'],
    ['ImageToTextTask', 'text']
  ]) {
    validateSolution({ [field]: 'example' }, { type });
    for (const value of ['', 123, null, [], {}])
      assert.throws(() => validateSolution({ [field]: value }, { type }));
  }
});
test('coordinate points and click limits are checked', () => {
  const task = { type: 'CoordinatesTask', minClicks: 1, maxClicks: 2 };
  validateSolution({ coordinates: [{ x: 0, y: 1 }] }, task);
  for (const coordinates of [
    [],
    [{}],
    [null],
    [{ x: -1, y: 0 }],
    [{ x: true, y: 0 }],
    [{ x: 1.5, y: 0 }],
    [
      { x: 0, y: 1 },
      { x: 0, y: 1 },
      { x: 0, y: 1 }
    ]
  ])
    assert.throws(() => validateSolution({ coordinates }, task));
});
test('GeeTest and Tencent require complete response fields', () => {
  for (const version of [3, 4]) {
    const fields =
      version === 4
        ? ['captcha_id', 'lot_number', 'pass_token', 'gen_time', 'captcha_output']
        : ['challenge', 'validate', 'seccode'];
    const solution = Object.fromEntries(fields.map((key) => [key, 'example']));
    validateSolution(solution, { type: 'GeeTestTaskProxyless', version });
    for (const key of fields)
      assert.throws(() =>
        validateSolution({ ...solution, [key]: '' }, { type: 'GeeTestTaskProxyless', version })
      );
  }
  const solution = { appid: 'app', ticket: 'ticket', randstr: 'random', ret: 0 };
  validateSolution(solution, { type: 'TencentTask' });
  for (const ret of [false, '0', 1, null])
    assert.throws(() => validateSolution({ ...solution, ret }, { type: 'TencentTask' }));
});
test('Kaleidoscope is a numeric string and balance is a finite number', () => {
  validateSolution('8', { type: 'PazlCaptchaTask' });
  for (const value of [8, '', 'eight', '-1', '1.5', null])
    assert.throws(() => validateSolution(value, { type: 'PazlCaptchaTask' }));
  validateBalance(12.34);
  for (const value of ['12.34', false, -1, Infinity, NaN, null])
    assert.throws(() => validateBalance(value));
});
test('missing, duplicate and changed image hashes are rejected', () => {
  const text = readFileSync(resolve(root, 'tests/fixtures/assets.sha256'), 'utf8');
  const lines = text.trim().split('\n');
  validateManifest(text, root);
  for (const value of [
    '',
    lines.slice(1).join('\n'),
    [...lines, lines[0]].join('\n'),
    text.replace(/^[a-f0-9]{64}/, '0'.repeat(64))
  ])
    assert.throws(() => validateManifest(value, root));
});

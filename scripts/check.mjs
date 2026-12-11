/** Syntax and structure checks never execute a paid example. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parse } from 'acorn';
import { loadCases } from '../tests/contracts.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cases = loadCases(root);
const unique = [...new Map(cases.map((item) => [item.file, item])).values()];
const readme = readFileSync(resolve(root, 'README.md'), 'utf8');
const guide = readFileSync(resolve(root, 'RUNNING.md'), 'utf8');
const template = readFileSync(resolve(root, '.env.example'), 'utf8');
const used = new Set();
const allowed = new Set([
  'node:fs',
  'node:path',
  'node:url',
  '@captcha-solver-api/javascript-sdk',
  'dotenv'
]);
function walk(node, visit) {
  visit(node);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) {
      for (const child of value) if (child?.type) walk(child, visit);
    } else if (value?.type) walk(value, visit);
  }
}
for (const fixture of unique) {
  const path = resolve(root, 'examples', fixture.file);
  const source = readFileSync(path, 'utf8');
  const tree = parse(source, { ecmaVersion: 'latest', sourceType: 'module' });
  let operations = 0;
  walk(tree, (node) => {
    assert(
      ![
        'FunctionDeclaration',
        'FunctionExpression',
        'ArrowFunctionExpression',
        'ClassDeclaration',
        'TryStatement',
        'ForStatement',
        'ForOfStatement',
        'ForInStatement',
        'WhileStatement',
        'DoWhileStatement'
      ].includes(node.type),
      'Keep the example flat: ' + fixture.file
    );
    if (node.type === 'ImportDeclaration') assert(allowed.has(node.source.value));
    if (node.type === 'CallExpression') {
      assert(!['fetch', 'setTimeout', 'setInterval'].includes(node.callee.name));
      const method = node.callee.property?.name;
      assert(!['createTask', 'getTaskResult', 'catch'].includes(method));
      if (['solve', 'getBalance'].includes(method)) operations += 1;
    }
    if (
      node.type === 'MemberExpression' &&
      node.object.type === 'MemberExpression' &&
      node.object.object?.name === 'process' &&
      node.object.property?.name === 'env'
    )
      used.add(node.property.name);
    if (node.type === 'NewExpression' && node.callee.name === 'CaptchaClient') {
      const settings = Object.fromEntries(
        node.arguments[0].properties
          .filter((p) => p.key.name !== 'clientKey')
          .map((p) => [p.key.name, p.value.value])
      );
      assert.deepEqual(settings, fixture.clientSettings);
    }
  });
  assert.equal(operations, 1, fixture.file);
  const maps = [...source.matchAll(/^ \* STEP-(\d+) - (.+)$/gm)].map((m) => [m[1], m[2]]);
  const steps = [...source.matchAll(/^\/\/ STEP-(\d+): (.+)$/gm)].map((m) => [m[1], m[2]]);
  assert(maps.length >= 3);
  assert.deepEqual(steps, maps);
  assert(readme.includes('](examples/' + fixture.file + ')'));
  assert(guide.includes('node examples/' + fixture.file));
  const checked = spawnSync(process.execPath, ['--check', path], { encoding: 'utf8' });
  assert.equal(checked.status, 0, checked.stderr);
}
const configured = new Set([...template.matchAll(/^([A-Z_0-9]+)=/gm)].map((m) => m[1]));
assert.deepEqual(
  [...used].sort(),
  [...configured].sort(),
  'Environment template must match the scripts.'
);
for (const filename of ['README.md', 'RUNNING.md', 'DEVELOPMENT.md', 'CONTRIBUTING.md']) {
  const source = readFileSync(resolve(root, filename), 'utf8');
  for (const match of source.matchAll(/\]\(([^\s)]+)\)/g)) {
    const link = match[1];
    if (link.includes('://') || link.startsWith('#') || link.startsWith('mailto:')) continue;
    readFileSync(resolve(root, link.split('#')[0]));
  }
}
console.log(
  'Checked ' +
    unique.length +
    ' examples and ' +
    used.size +
    ' environment settings; no examples executed.'
);

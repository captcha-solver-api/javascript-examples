import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute, posix, relative, resolve } from 'node:path';

export const TYPES = new Set([
  'RecaptchaV2TaskProxyless',
  'RecaptchaV2Task',
  'RecaptchaV2EnterpriseTaskProxyless',
  'RecaptchaV2EnterpriseTask',
  'RecaptchaV3TaskProxyless',
  'TurnstileTaskProxyless',
  'TurnstileTask',
  'YandexSmartCaptchaTaskProxyless',
  'YandexSmartCaptchaTask',
  'GeeTestTaskProxyless',
  'GeeTestTask',
  'ImageToTextTask',
  'CoordinatesTask',
  'SmartCaptchaTask',
  'PazlCaptchaTask',
  'TencentTaskProxyless',
  'TencentTask',
  'FriendlyCaptchaTaskProxyless',
  'FriendlyCaptchaTask'
]);

export function files(directory, suffix = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? files(path, suffix) : path.endsWith(suffix) ? [path] : [];
  });
}

export function safeFile(root, name) {
  assert(typeof name === 'string' && name && !name.includes('\\') && !name.includes(':'));
  assert(!isAbsolute(name) && posix.normalize(name) === name && !name.split('/').includes('..'));
  const path = resolve(root, name);
  assert(existsSync(path) && statSync(path).isFile(), 'Missing fixture file: ' + name);
  const inside = relative(realpathSync(root), realpathSync(path));
  assert(inside && !inside.startsWith('..') && !isAbsolute(inside));
  return path;
}

export function validateCases(cases, root) {
  assert(Array.isArray(cases) && cases.length, 'Fixtures must be a non-empty array.');
  const names = new Set();
  const covered = new Set();
  for (const fixture of cases) {
    assert(fixture && typeof fixture === 'object' && !Array.isArray(fixture));
    assert(typeof fixture.name === 'string' && fixture.name.trim() && !names.has(fixture.name));
    names.add(fixture.name);
    safeFile(resolve(root, 'examples'), fixture.file);
    assert(fixture.file.endsWith('.js'));
    covered.add(fixture.file);
    assert(fixture.env && typeof fixture.env === 'object' && !Array.isArray(fixture.env));
    assert.equal(fixture.env.CAPTCHA_API_KEY, 'PRIVATE_API_KEY');
    for (const [name, value] of Object.entries(fixture.env)) {
      assert(/^[A-Z_][A-Z_0-9]*$/.test(name) && typeof value === 'string');
      assert(!['NODE_OPTIONS', 'NODE_PATH', 'NODE_EXTRA_CA_CERTS'].includes(name));
    }
    assert(['createTask', 'getBalance'].includes(fixture.endpoint ?? 'createTask'));
    if (fixture.endpoint === 'getBalance') {
      assert(!fixture.task && !fixture.sdkClass);
    } else {
      assert(fixture.task && TYPES.has(fixture.task.type));
      assert(typeof fixture.sdkClass === 'string' && fixture.sdkClass);
    }
    assert(fixture.languagePool === undefined || ['en', 'ru'].includes(fixture.languagePool));
    const assets = fixture.assets ?? {};
    assert(assets && typeof assets === 'object' && !Array.isArray(assets));
    for (const [field, asset] of Object.entries(assets)) {
      assert(['body', 'image', 'imgInstructions'].includes(field));
      safeFile(resolve(root, 'assets'), asset);
    }
    assert(
      fixture.clientSettings &&
        typeof fixture.clientSettings === 'object' &&
        !Array.isArray(fixture.clientSettings)
    );
    for (const [field, value] of Object.entries(fixture.clientSettings)) {
      if (field === 'debug') assert.equal(typeof value, 'boolean');
      else
        assert(
          ['timeout', 'pollingInterval'].includes(field) && Number.isFinite(value) && value > 0
        );
    }
  }
  const actual = files(resolve(root, 'examples'), '.js').map((path) =>
    relative(resolve(root, 'examples'), path).replaceAll('\\', '/')
  );
  assert.deepEqual([...covered].sort(), actual.sort(), 'Every script must have a request fixture.');
  return cases;
}

export function loadCases(root) {
  return validateCases(
    JSON.parse(readFileSync(resolve(root, 'tests/fixtures/tasks.json'), 'utf8')),
    root
  );
}

export function validateSolution(solution, task) {
  const kind = task.type;
  assert(TYPES.has(kind));
  if (kind === 'PazlCaptchaTask') {
    assert(typeof solution === 'string' && /^[0-9]+$/.test(solution));
    return;
  }
  assert(solution && typeof solution === 'object' && !Array.isArray(solution));
  let required;
  if (kind.startsWith('Recaptcha')) required = ['gRecaptchaResponse'];
  else if (kind === 'ImageToTextTask') required = ['text'];
  else if (kind.startsWith('GeeTest'))
    required =
      task.version === 4
        ? ['captcha_id', 'lot_number', 'pass_token', 'gen_time', 'captcha_output']
        : ['challenge', 'validate', 'seccode'];
  else if (kind.startsWith('Tencent')) {
    required = ['appid', 'ticket', 'randstr'];
    assert.equal(solution.ret, 0);
  } else if (['CoordinatesTask', 'SmartCaptchaTask'].includes(kind)) {
    assert(Array.isArray(solution.coordinates) && solution.coordinates.length);
    assert(solution.coordinates.length >= (task.minClicks ?? 1));
    assert(solution.coordinates.length <= (task.maxClicks ?? Infinity));
    for (const point of solution.coordinates) {
      assert(
        point && ['x', 'y'].every((axis) => Number.isInteger(point[axis]) && point[axis] >= 0)
      );
    }
    return;
  } else required = ['token'];
  for (const field of required) assert(typeof solution[field] === 'string' && solution[field]);
  if (kind.startsWith('Recaptcha') && 'token' in solution)
    assert.equal(solution.token, solution.gRecaptchaResponse);
}

export function validateBalance(value) {
  assert(Number.isFinite(value) && value >= 0);
}

export function validateManifest(text, root) {
  const names = new Set();
  assert(text.trim(), 'Image manifest must not be empty.');
  for (const line of text.trim().split(/\r?\n/)) {
    const match = line.match(/^([a-f0-9]{64})  (\S+)$/);
    assert(match && !names.has(match[2]));
    names.add(match[2]);
    const path = safeFile(resolve(root, 'assets'), match[2]);
    assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'), match[1]);
  }
  const actual = files(resolve(root, 'assets/captchas')).map((path) =>
    relative(resolve(root, 'assets'), path).replaceAll('\\', '/')
  );
  assert.deepEqual([...names].sort(), actual.sort());
}

export function solutionFor(task) {
  if (task.type.startsWith('Recaptcha')) return { gRecaptchaResponse: 'TEST_TOKEN' };
  if (task.type === 'ImageToTextTask') return { text: task.math ? '11' : 'hgmhn' };
  if (task.type === 'PazlCaptchaTask') return '8';
  if (task.type.startsWith('Tencent'))
    return { appid: '123456789', ret: 0, ticket: 'TEST_TICKET', randstr: 'TEST_RANDOM' };
  if (task.type.startsWith('GeeTest'))
    return Object.fromEntries(
      (task.version === 4
        ? ['captcha_id', 'lot_number', 'pass_token', 'gen_time', 'captcha_output']
        : ['challenge', 'validate', 'seccode']
      ).map((key) => [key, 'example'])
    );
  if (task.type === 'SmartCaptchaTask')
    return {
      coordinates: [
        { x: 118, y: 142 },
        { x: 216, y: 127 },
        { x: 62, y: 59 },
        { x: 252, y: 30 },
        { x: 173, y: 42 }
      ]
    };
  if (task.type === 'CoordinatesTask')
    return {
      coordinates: task.maxClicks
        ? [
            { x: 110, y: 150 },
            { x: 430, y: 125 }
          ]
        : [{ x: 140, y: 110 }]
    };
  return { token: 'TEST_TOKEN' };
}

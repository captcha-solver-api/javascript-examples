/** Test-only bootstrap. Real example files run with the actual installed SDK. */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import tls from 'node:tls';
import timers from 'node:timers';
import promises from 'node:timers/promises';
import { syncBuiltinESMExports } from 'node:module';
import { solutionFor } from './contracts.mjs';

const fixture = JSON.parse(process.env.EXAMPLE_FIXTURE);
const root = process.env.EXAMPLE_ROOT;
const failure = process.env.EXAMPLE_FAILURE;
const trace = { requests: [], prints: [], debug: [] };
process.on('exit', () => writeFileSync(process.env.EXAMPLE_TRACE, JSON.stringify(trace)));
const originalLog = console.log;
console.log = (...args) => {
  trace.prints.push(args);
  originalLog(...args);
};
console.debug = (...args) => trace.debug.push(args.join(' '));

function forbidden() {
  throw new Error('Real network is forbidden in example tests.');
}
http.request = http.get = https.request = https.get = forbidden;
net.connect = net.createConnection = tls.connect = forbidden;
net.Socket.prototype.connect = forbidden;
const realTimeout = timers.setTimeout;
globalThis.setTimeout = timers.setTimeout = (callback, _delay, ...args) =>
  realTimeout(callback, 0, ...args);
promises.setTimeout = async () => undefined;
syncBuiltinESMExports();

const task = { ...fixture.task };
for (const [field, asset] of Object.entries(fixture.assets ?? {})) {
  task[field] = readFileSync(resolve(root, 'assets', asset)).toString('base64');
}
let polls = 0;
globalThis.fetch = async (input, options) => {
  const url = typeof input === 'string' ? input : input.url;
  const endpoint = url.split('/').at(-1);
  assert.equal(url, 'https://api.captcha-solver.com/' + endpoint);
  assert.equal(options.method.toUpperCase(), 'POST');
  const payload = JSON.parse(options.body);
  trace.requests.push({
    endpoint,
    payload,
    headers: Object.fromEntries(new Headers(options.headers))
  });
  if (endpoint === 'createTask') {
    const expected = { clientKey: 'PRIVATE_API_KEY', task };
    if (fixture.languagePool) expected.languagePool = fixture.languagePool;
    assert.deepEqual(payload, expected);
  } else if (endpoint === 'getBalance') {
    assert.deepEqual(payload, { clientKey: 'PRIVATE_API_KEY' });
  } else {
    assert.equal(endpoint, 'getTaskResult');
    assert.deepEqual(payload, { clientKey: 'PRIVATE_API_KEY', taskId: 123 });
    polls += 1;
  }
  const active = failure.startsWith('poll-')
    ? endpoint === 'getTaskResult'
      ? failure.slice(5)
      : ''
    : failure;
  if (active === 'network') throw new TypeError('Synthetic connection failure');
  if (active === 'timeout') throw new DOMException('Synthetic timeout', 'TimeoutError');
  if (active === 'http')
    return new Response('Synthetic failure', { status: 503, statusText: 'Service Unavailable' });
  if (active === 'json') return new Response('not JSON', { status: 200 });
  let body;
  if (active === 'api')
    body = {
      errorId: 1,
      errorCode: 'ERROR_CAPTCHA_UNSOLVABLE',
      errorDescription: 'Synthetic unsolvable'
    };
  else if (endpoint === 'createTask') body = { errorId: 0, taskId: 123 };
  else if (endpoint === 'getBalance') body = { errorId: 0, balance: '12.34' };
  else
    body =
      polls === 1
        ? { errorId: 0, status: 'processing' }
        : { errorId: 0, status: 'ready', solution: solutionFor(task) };
  return new Response(JSON.stringify(body), { status: 200 });
};

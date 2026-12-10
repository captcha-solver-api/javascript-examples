/**
 * Solve Cloudflare Turnstile without a customer proxy.
 *
 * How it works:
 * STEP-01 - Configure the SDK client.
 * STEP-02 - Create the SDK task.
 * STEP-03 - Call SDK solve() and print its solution.
 */

import { fileURLToPath } from 'node:url';
import { CaptchaClient, Tasks } from '@captcha-solver-api/javascript-sdk';
import dotenv from 'dotenv';

// STEP-01: Configure the SDK client.
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });
const client = new CaptchaClient({ clientKey: process.env.CAPTCHA_API_KEY });

// STEP-02: Create the SDK task.
const task = new Tasks.TurnstileProxyless({
  websiteURL: process.env.TURNSTILE_TARGET_URL,
  websiteKey: process.env.TURNSTILE_SITE_KEY,
  action: process.env.TURNSTILE_ACTION || undefined,
  data: process.env.TURNSTILE_DATA || undefined,
  pagedata: process.env.TURNSTILE_PAGEDATA || undefined,
  userAgent: process.env.TURNSTILE_USER_AGENT || undefined
});

// STEP-03: Call SDK solve() and print its solution.
const solution = await client.solve(task);
// Example SDK solution; illustrative values and abbreviated tokens.
// {
//   "token": "0...."
// }
console.log(JSON.stringify(solution, null, 2));

/**
 * Solve GeeTest v3 without a customer proxy.
 *
 * How it works:
 * STEP-01 - Configure the SDK client.
 * STEP-02 - Create the SDK task.
 * STEP-03 - Call SDK solve() and print its solution.
 *
 * Capture a fresh challenge from the target page before each run.
 */

import { fileURLToPath } from 'node:url';
import { CaptchaClient, Tasks } from '@captcha-solver-api/javascript-sdk';
import dotenv from 'dotenv';

// STEP-01: Configure the SDK client.
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });
const client = new CaptchaClient({ clientKey: process.env.CAPTCHA_API_KEY, timeout: 300000 });

// STEP-02: Create the SDK task.
const task = new Tasks.GeeTestProxyless({
  websiteURL: process.env.GEETEST_V3_TARGET_URL,
  version: 3,
  gt: process.env.GEETEST_V3_GT,
  challenge: process.env.GEETEST_V3_CHALLENGE,
  geetestApiServerSubdomain: process.env.GEETEST_V3_API_SUBDOMAIN || undefined,
  userAgent: process.env.GEETEST_V3_USER_AGENT || undefined,
  risk_type: process.env.GEETEST_V3_RISK_TYPE || undefined
});

// STEP-03: Call SDK solve() and print its solution.
const solution = await client.solve(task);
// Example SDK solution; illustrative values and abbreviated tokens.
// {
//   "challenge": "...",
//   "validate": "...",
//   "seccode": "..."
// }
console.log(JSON.stringify(solution, null, 2));

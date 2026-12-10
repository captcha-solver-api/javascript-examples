/**
 * Solve Tencent CAPTCHA through your proxy.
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
const task = new Tasks.TencentTask({
  websiteURL: process.env.TENCENT_TARGET_URL,
  appId: process.env.TENCENT_APP_ID,
  captchaScript: process.env.TENCENT_SCRIPT_URL || undefined,
  proxyType: process.env.PROXY_TYPE || 'http',
  proxyAddress: process.env.PROXY_ADDRESS,
  proxyPort: Number(process.env.PROXY_PORT),
  proxyLogin: process.env.PROXY_LOGIN || undefined,
  proxyPassword: process.env.PROXY_PASSWORD || undefined
});

// STEP-03: Call SDK solve() and print its solution.
const solution = await client.solve(task);
// Example SDK solution; illustrative values and abbreviated tokens.
// {
//   "appid": "123456789",
//   "ret": 0,
//   "ticket": "t03...",
//   "randstr": "@Ab1"
// }
console.log(JSON.stringify(solution, null, 2));

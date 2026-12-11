/**
 * Solve Friendly Captcha v1 without a customer proxy.
 *
 * How it works:
 * STEP-01 - Configure the SDK client.
 * STEP-02 - Create the SDK task.
 * STEP-03 - Call SDK solve() and print its solution.
 *
 * Block the widget script before loading the target page when applying the token.
 */

import { fileURLToPath } from 'node:url';
import { CaptchaClient, Tasks } from '@captcha-solver-api/javascript-sdk';
import dotenv from 'dotenv';

// STEP-01: Configure the SDK client.
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });
const client = new CaptchaClient({ clientKey: process.env.CAPTCHA_API_KEY });

// STEP-02: Create the SDK task.
const task = new Tasks.FriendlyCaptchaTaskProxyless({
  websiteURL: process.env.FRIENDLY_CAPTCHA_V1_TARGET_URL,
  websiteKey: process.env.FRIENDLY_CAPTCHA_V1_SITE_KEY,
  version: 'v1',
  moduleScript: process.env.FRIENDLY_CAPTCHA_V1_MODULE_SCRIPT || undefined,
  nomoduleScript: process.env.FRIENDLY_CAPTCHA_V1_NOMODULE_SCRIPT || undefined
});

// STEP-03: Call SDK solve() and print its solution.
const solution = await client.solve(task);
// Example SDK solution; illustrative values and abbreviated tokens.
// {
//   "token": "1d4d2fdafdd6...ABi6SwA.AgBC"
// }
console.log(JSON.stringify(solution, null, 2));

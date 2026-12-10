/**
 * Solve Yandex SmartCaptcha without a customer proxy.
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
const task = new Tasks.YandexSmartCaptchaTaskProxyless({
  websiteURL: process.env.YANDEX_SMARTCAPTCHA_TARGET_URL,
  websiteKey: process.env.YANDEX_SMARTCAPTCHA_SITE_KEY,
  userAgent: process.env.YANDEX_SMARTCAPTCHA_USER_AGENT || undefined,
  cookies: process.env.YANDEX_SMARTCAPTCHA_COOKIES || undefined
});

// STEP-03: Call SDK solve() and print its solution.
const solution = await client.solve(task);
// Example SDK solution; illustrative values and abbreviated tokens.
// {
//   "token": "..."
// }
console.log(JSON.stringify(solution, null, 2));

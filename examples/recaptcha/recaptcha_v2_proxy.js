/**
 * Solve reCAPTCHA v2 through your proxy.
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
const task = new Tasks.RecaptchaV2({
  websiteURL: process.env.RECAPTCHA_V2_TARGET_URL,
  websiteKey: process.env.RECAPTCHA_V2_SITE_KEY,
  isInvisible: JSON.parse(process.env.RECAPTCHA_V2_IS_INVISIBLE || 'false'),
  recaptchaDataSValue: process.env.RECAPTCHA_V2_DATA_S || undefined,
  apiDomain: process.env.RECAPTCHA_V2_API_DOMAIN || undefined,
  userAgent: process.env.RECAPTCHA_V2_USER_AGENT || undefined,
  cookies: process.env.RECAPTCHA_V2_COOKIES || undefined,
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
//   "gRecaptchaResponse": "03AGdBq..."
// }
console.log(JSON.stringify(solution, null, 2));

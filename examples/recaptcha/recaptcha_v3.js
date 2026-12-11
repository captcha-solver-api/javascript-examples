/**
 * Solve reCAPTCHA v3 without a customer proxy.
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
const minScore = Number(process.env.RECAPTCHA_V3_MIN_SCORE || '0.3');
const task = new Tasks.RecaptchaV3Proxyless({
  websiteURL: process.env.RECAPTCHA_V3_TARGET_URL,
  websiteKey: process.env.RECAPTCHA_V3_SITE_KEY,
  minScore: minScore,
  pageAction: process.env.RECAPTCHA_V3_PAGE_ACTION || undefined,
  isEnterprise: JSON.parse(process.env.RECAPTCHA_V3_IS_ENTERPRISE || 'false'),
  apiDomain: process.env.RECAPTCHA_V3_API_DOMAIN || undefined
});

// STEP-03: Call SDK solve() and print its solution.
const solution = await client.solve(task);
// Example SDK solution; illustrative values and abbreviated tokens.
// {
//   "gRecaptchaResponse": "03AGdBq..."
// }
console.log(JSON.stringify(solution, null, 2));

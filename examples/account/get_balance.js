/**
 * Read the account balance without creating a CAPTCHA task.
 *
 * How it works:
 * STEP-01 - Configure the SDK client.
 * STEP-02 - Call SDK getBalance().
 * STEP-03 - Print the balance.
 */

import { fileURLToPath } from 'node:url';
import { CaptchaClient } from '@captcha-solver-api/javascript-sdk';
import dotenv from 'dotenv';

// STEP-01: Configure the SDK client.
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });
const client = new CaptchaClient({ clientKey: process.env.CAPTCHA_API_KEY });

// STEP-02: Call SDK getBalance().
const balance = await client.getBalance();

// STEP-03: Print the balance.
// Example balance: 12.34 (a number).
console.log(JSON.stringify(balance, null, 2));

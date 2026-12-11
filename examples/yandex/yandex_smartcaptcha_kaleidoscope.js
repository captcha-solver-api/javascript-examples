/**
 * Solve Yandex Kaleidoscope from local image data.
 *
 * How it works:
 * STEP-01 - Configure the SDK client.
 * STEP-02 - Read and encode the images.
 * STEP-03 - Create the task and call SDK solve().
 * STEP-04 - Print the SDK solution.
 *
 * Keep the captured steps paired with their challenge image.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CaptchaClient, Tasks } from '@captcha-solver-api/javascript-sdk';
import dotenv from 'dotenv';

// STEP-01: Configure the SDK client.
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });
const client = new CaptchaClient({ clientKey: process.env.CAPTCHA_API_KEY });

// STEP-02: Read and encode the images.
const root = fileURLToPath(new URL('../../', import.meta.url));
const imagePath = resolve(
  root,
  process.env.YANDEX_SMARTCAPTCHA_KALEIDOSCOPE_IMAGE ||
    'assets/captchas/yandex-smartcaptcha-kaleidoscope.jpg'
);
const steps =
  process.env.YANDEX_SMARTCAPTCHA_KALEIDOSCOPE_STEPS ||
  '[7,15,14,0,11,6,6,0,11,15,6,10,1,14,3,12,9,0,15,1,5,1,8,11,12,11,0,12,1,10,1,4,14,6,10,6,10,8,3,0,5,9,7,8,0,3,8,0,9,12,12,11,3,0,8,10]';
const image = readFileSync(imagePath).toString('base64');

// STEP-03: Create the task and call SDK solve().
const task = new Tasks.YandexSmartCaptchaKaleidoscopeTask({
  image: image,
  task: steps
});
const solution = await client.solve(task);

// STEP-04: Print the SDK solution.
// Example SDK solution; illustrative values.
// "8"
console.log(JSON.stringify(solution, null, 2));

/**
 * Solve Yandex ordered-image clicks from local image data.
 *
 * How it works:
 * STEP-01 - Configure the SDK client.
 * STEP-02 - Read and encode the images.
 * STEP-03 - Create the task and call SDK solve().
 * STEP-04 - Print the SDK solution.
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
  process.env.YANDEX_SMARTCAPTCHA_IMAGE_IMAGE || 'assets/captchas/yandex-smartcaptcha-image.jpg'
);
const image = readFileSync(imagePath).toString('base64');
const instructionsPath = resolve(
  root,
  process.env.YANDEX_SMARTCAPTCHA_IMAGE_INSTRUCTIONS ||
    'assets/captchas/yandex-smartcaptcha-instructions.png'
);
const instructions = readFileSync(instructionsPath).toString('base64');

// STEP-03: Create the task and call SDK solve().
const task = new Tasks.YandexSmartCaptchaImageTask({
  image: image,
  imgInstructions: instructions,
  comment: process.env.YANDEX_SMARTCAPTCHA_IMAGE_COMMENT || undefined
});
const solution = await client.solve(task);

// STEP-04: Print the SDK solution.
// Example SDK solution; illustrative values.
// {
//   "coordinates": [
//     {
//       "x": 118,
//       "y": 142
//     },
//     {
//       "x": 216,
//       "y": 127
//     },
//     {
//       "x": 62,
//       "y": 59
//     },
//     {
//       "x": 252,
//       "y": 30
//     },
//     {
//       "x": 173,
//       "y": 42
//     }
//   ]
// }
console.log(JSON.stringify(solution, null, 2));

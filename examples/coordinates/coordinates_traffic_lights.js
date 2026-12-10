/**
 * Solve a traffic-light CAPTCHA from local image data.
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
const bodyPath = resolve(
  root,
  process.env.COORDINATES_TRAFFIC_LIGHTS_IMAGE || 'assets/captchas/traffic-lights.png'
);
const body = readFileSync(bodyPath).toString('base64');
const instructionsPath = resolve(
  root,
  process.env.COORDINATES_TRAFFIC_LIGHTS_INSTRUCTIONS ||
    'assets/captchas/traffic-lights-instructions.png'
);
const instructions = readFileSync(instructionsPath).toString('base64');

// STEP-03: Create the task and call SDK solve().
const task = new Tasks.CoordinatesTask({
  body: body,
  comment: process.env.COORDINATES_TRAFFIC_LIGHTS_COMMENT || undefined,
  minClicks: 1,
  maxClicks: 5,
  imgInstructions: instructions
});
const solution = await client.solve(task);

// STEP-04: Print the SDK solution.
// Example SDK solution; illustrative values.
// {
//   "coordinates": [
//     {
//       "x": 110,
//       "y": 150
//     },
//     {
//       "x": 430,
//       "y": 125
//     }
//   ]
// }
console.log(JSON.stringify(solution, null, 2));

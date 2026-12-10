# Running the examples

Use Node.js 22+ and install dependencies with `npm ci`. Commands below start at the repository root;
an absolute script path works from any directory. Each solve command creates one paid task.

## Configuration

Keep your existing local `.env`. For a fresh clone, copy [.env.example](.env.example) to `.env`
and fill in the selected example's settings. The example loads this file through dotenv.
Existing environment values take precedence. Keep keys, private targets and proxy credentials out of Git.

Every command requires `CAPTCHA_API_KEY`. Values are read from `process.env` and passed to the SDK. Booleans and objects use JSON notation (`true`, `false`, `{}`).
SDK task parameters are visible in each constructor; SDK validation and errors are left to the SDK.

| Configuration group     | Required settings                                                                                                                                                                            | Additional settings                                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| reCAPTCHA v2            | `RECAPTCHA_V2_TARGET_URL`, `RECAPTCHA_V2_SITE_KEY`                                                                                                                                           | `RECAPTCHA_V2_IS_INVISIBLE` true/false; optional data-s, API domain, User-Agent and cookies.                         |
| reCAPTCHA v2 Enterprise | `RECAPTCHA_V2_ENTERPRISE_TARGET_URL`, `RECAPTCHA_V2_ENTERPRISE_SITE_KEY`                                                                                                                     | `RECAPTCHA_V2_ENTERPRISE_PAYLOAD` JSON object, invisible flag, API domain, User-Agent and cookies.                   |
| reCAPTCHA v3            | `RECAPTCHA_V3_TARGET_URL`, `RECAPTCHA_V3_SITE_KEY`                                                                                                                                           | `RECAPTCHA_V3_MIN_SCORE` 0.3/0.7/0.9; `RECAPTCHA_V3_IS_ENTERPRISE` true/false, action and API domain.                |
| Turnstile widget        | `TURNSTILE_TARGET_URL`, `TURNSTILE_SITE_KEY`                                                                                                                                                 | Optional action, data, pagedata and User-Agent.                                                                      |
| Cloudflare Challenge    | `TURNSTILE_CHALLENGE_TARGET_URL`, `TURNSTILE_CHALLENGE_SITE_KEY`, `TURNSTILE_CHALLENGE_ACTION`, `TURNSTILE_CHALLENGE_DATA`, `TURNSTILE_CHALLENGE_PAGEDATA`, `TURNSTILE_CHALLENGE_USER_AGENT` | Capture fresh values from one browser session and keep that User-Agent when applying the token.                      |
| Yandex token            | `YANDEX_SMARTCAPTCHA_TARGET_URL`, `YANDEX_SMARTCAPTCHA_SITE_KEY`                                                                                                                             | Optional User-Agent and cookies.                                                                                     |
| GeeTest v3              | `GEETEST_V3_TARGET_URL`, `GEETEST_V3_GT`, `GEETEST_V3_CHALLENGE`                                                                                                                             | Capture a fresh challenge before each run. Optional API subdomain, User-Agent and risk_type.                         |
| GeeTest v4              | `GEETEST_V4_TARGET_URL`, `GEETEST_V4_CAPTCHA_ID`                                                                                                                                             | Sent as `initParameters.captcha_id` with numeric `version: 4`. Optional API subdomain, User-Agent and risk_type.     |
| Friendly Captcha v1     | `FRIENDLY_CAPTCHA_V1_TARGET_URL`, `FRIENDLY_CAPTCHA_V1_SITE_KEY`                                                                                                                             | Fixed `version: "v1"`; independent `FRIENDLY_CAPTCHA_V1_MODULE_SCRIPT` / `FRIENDLY_CAPTCHA_V1_NOMODULE_SCRIPT` URLs. |
| Friendly Captcha v2     | `FRIENDLY_CAPTCHA_V2_TARGET_URL`, `FRIENDLY_CAPTCHA_V2_SITE_KEY`                                                                                                                             | Fixed `version: "v2"`; independent `FRIENDLY_CAPTCHA_V2_MODULE_SCRIPT` / `FRIENDLY_CAPTCHA_V2_NOMODULE_SCRIPT` URLs. |
| Tencent                 | `TENCENT_TARGET_URL`, `TENCENT_APP_ID`                                                                                                                                                       | Optional `TENCENT_SCRIPT_URL` supplies captchaScript.                                                                |

The full environment variable names are listed in [.env.example](.env.example).
For each **Proxy** command, set `PROXY_ADDRESS` and numeric `PROXY_PORT`;
`PROXY_TYPE` defaults to http (also socks4/socks5). `PROXY_LOGIN` and `PROXY_PASSWORD` are optional.

For Friendly Captcha, script URLs come from the widget's module/nomodule script tags.
Before applying a token, block the widget script before loading the target page;
see [token usage](https://captcha-solver.com/en/docs/token-usage#friendly-captcha).

## Submit one CAPTCHA

| CAPTCHA                 | Mode      | Command                                                        |
| ----------------------- | --------- | -------------------------------------------------------------- |
| reCAPTCHA v2            | Proxyless | `node examples/recaptcha/recaptcha_v2_proxyless.js`            |
| reCAPTCHA v2            | Proxy     | `node examples/recaptcha/recaptcha_v2_proxy.js`                |
| reCAPTCHA v2 Enterprise | Proxyless | `node examples/recaptcha/recaptcha_v2_enterprise_proxyless.js` |
| reCAPTCHA v2 Enterprise | Proxy     | `node examples/recaptcha/recaptcha_v2_enterprise_proxy.js`     |
| reCAPTCHA v3            | Proxyless | `node examples/recaptcha/recaptcha_v3.js`                      |
| Cloudflare Turnstile    | Proxyless | `node examples/cloudflare/turnstile_proxyless.js`              |
| Cloudflare Turnstile    | Proxy     | `node examples/cloudflare/turnstile_proxy.js`                  |
| Cloudflare Challenge    | Proxyless | `node examples/cloudflare/turnstile_challenge_proxyless.js`    |
| Cloudflare Challenge    | Proxy     | `node examples/cloudflare/turnstile_challenge_proxy.js`        |
| Yandex SmartCaptcha     | Proxyless | `node examples/yandex/yandex_smartcaptcha_proxyless.js`        |
| Yandex SmartCaptcha     | Proxy     | `node examples/yandex/yandex_smartcaptcha_proxy.js`            |
| GeeTest v3              | Proxyless | `node examples/geetest/geetest_v3_proxyless.js`                |
| GeeTest v3              | Proxy     | `node examples/geetest/geetest_v3_proxy.js`                    |
| GeeTest v4              | Proxyless | `node examples/geetest/geetest_v4_proxyless.js`                |
| GeeTest v4              | Proxy     | `node examples/geetest/geetest_v4_proxy.js`                    |
| Tencent CAPTCHA         | Proxyless | `node examples/tencent/tencent_proxyless.js`                   |
| Tencent CAPTCHA         | Proxy     | `node examples/tencent/tencent_proxy.js`                       |
| Friendly Captcha v1     | Proxyless | `node examples/friendly/friendly_captcha_v1_proxyless.js`      |
| Friendly Captcha v1     | Proxy     | `node examples/friendly/friendly_captcha_v1_proxy.js`          |
| Friendly Captcha v2     | Proxyless | `node examples/friendly/friendly_captcha_v2_proxyless.js`      |
| Friendly Captcha v2     | Proxy     | `node examples/friendly/friendly_captcha_v2_proxy.js`          |

Image and coordinate examples use the bundled images by default:

| Scenario                                      | Command                                                    | Optional image/content settings                                                                                     |
| --------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| a text CAPTCHA                                | `node examples/image/image_to_text_text.js`                | `IMAGE_TO_TEXT_TEXT_IMAGE`                                                                                          |
| a math CAPTCHA                                | `node examples/image/image_to_text_math.js`                | `IMAGE_TO_TEXT_MATH_IMAGE`, `IMAGE_TO_TEXT_MATH_INSTRUCTIONS`                                                       |
| a text CAPTCHA using a selected language pool | `node examples/image/image_to_text_language_pool.js`       | `LANGUAGE_POOL`, `IMAGE_TO_TEXT_TEXT_IMAGE`                                                                         |
| a fruit-click CAPTCHA                         | `node examples/coordinates/coordinates_fruit.js`           | `COORDINATES_FRUIT_IMAGE`, `COORDINATES_FRUIT_COMMENT`                                                              |
| a traffic-light CAPTCHA                       | `node examples/coordinates/coordinates_traffic_lights.js`  | `COORDINATES_TRAFFIC_LIGHTS_IMAGE`, `COORDINATES_TRAFFIC_LIGHTS_INSTRUCTIONS`, `COORDINATES_TRAFFIC_LIGHTS_COMMENT` |
| Yandex ordered-image clicks                   | `node examples/yandex/yandex_smartcaptcha_image.js`        | `YANDEX_SMARTCAPTCHA_IMAGE_IMAGE`, `YANDEX_SMARTCAPTCHA_IMAGE_INSTRUCTIONS`, `YANDEX_SMARTCAPTCHA_IMAGE_COMMENT`    |
| Yandex Kaleidoscope                           | `node examples/yandex/yandex_smartcaptcha_kaleidoscope.js` | `YANDEX_SMARTCAPTCHA_KALEIDOSCOPE_IMAGE`, `YANDEX_SMARTCAPTCHA_KALEIDOSCOPE_STEPS`                                  |

Relative image paths start at the repository root; absolute paths are supported.
Replace matching image/instruction pairs together. Replace Kaleidoscope image and steps together;
set `YANDEX_SMARTCAPTCHA_KALEIDOSCOPE_STEPS` from the same challenge when replacing its image.
The captured JSON array string is passed directly to the SDK.
`LANGUAGE_POOL` selects en (default) or ru in the dedicated language-pool example; the SDK sends it
outside the task object.

## Read the solution

Every solve example prints the complete SDK solution as JSON, with an illustrative solution comment
next to its output. This is the `solution` value returned by `solve()`.

| CAPTCHA                                                            | SDK solution fields                                                            |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| reCAPTCHA v2 / Enterprise / v3                                     | `gRecaptchaResponse` string                                                    |
| Turnstile / Cloudflare Challenge / Yandex token / Friendly Captcha | `token` string                                                                 |
| Image to Text                                                      | `text` string                                                                  |
| Coordinates / Yandex image                                         | `coordinates` ordered array of numeric x/y points                              |
| GeeTest v3                                                         | `challenge`, `validate`, `seccode` strings                                     |
| GeeTest v4                                                         | `captcha_id`, `lot_number`, `pass_token`, `gen_time`, `captcha_output` strings |
| Tencent                                                            | `appid`, `ticket`, `randstr` strings and numeric `ret`                         |
| Kaleidoscope                                                       | A string containing the slider-arrow click count, e.g. `"8"`                   |

Coordinate points are pixels from the image's top-left corner. Preserve their order.
Website submission, callbacks and verification are specific to the target integration.
An API solution alone does not establish page acceptance.

## Check balance

Only the API key is required; this call creates no task:

```bash
node examples/account/get_balance.js
```

The JSON balance is a number, for example 12.34.

## SDK debug logging

```bash
node examples/debug/debug_mode.js
```

This solves one paid Image to Text task with `debug: true`, prints the SDK solution and lets
the SDK emit its diagnostic events before the final JSON result. Debug logging is opt-in and does not change task handling.

## Errors

Errors propagate through the top-level `await` and produce a nonzero process exit code. The SDK
owns validation, polling, timeouts and typed API errors. Examples add no task retry or replacement.
See the [SDK reference](https://github.com/captcha-solver-api/javascript-sdk) for application error handling.

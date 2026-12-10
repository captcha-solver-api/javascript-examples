# Captcha Solver API JavaScript Examples

![js-examples-banner](assets/repo-banner-javascript.png)

Standalone examples using the official [JavaScript SDK](https://github.com/captcha-solver-api/javascript-sdk).
The family-based layout and short `How it works` / `STEP-*` comments follow the cURL and Python
examples repositories. Each CAPTCHA file makes one SDK `solve()` call and prints its solution as JSON.

## Installation

Use Node.js 22+ and the published JavaScript SDK 2.1.0+:

```bash
git clone https://github.com/captcha-solver-api/javascript-examples.git
cd javascript-examples
npm ci
```

Copy [.env.example](.env.example) to your local `.env` only if you do not already have one.
Fill in the API key and settings for the selected example; existing environment values take precedence.
See [RUNNING.md](RUNNING.md) for all settings, commands and solution formats.

## Usage

```bash
node examples/recaptcha/recaptcha_v2_proxyless.js
```

The SDK owns task creation, status polling, timeouts and API errors. Examples contain only input
preparation, a task constructor, one SDK call and output. Every solve command creates one paid task;
the balance command creates none. A returned solution does not prove that the target website accepted it.
Paths to `.env` and images start at the repository root, independently of the current working directory.

## Examples

`Proxyless` uses the service's solving IPs. `Proxy` uses the proxy configured in the task,
independently of the SDK's HTTP connection. Collect target and session parameters before running.

| CAPTCHA                 | SDK task classes                                             | Proxyless                                                          | Proxy                                                          |
| ----------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------ | -------------------------------------------------------------- |
| reCAPTCHA v2            | `RecaptchaV2Proxyless` / `RecaptchaV2`                       | [Example](examples/recaptcha/recaptcha_v2_proxyless.js)            | [Example](examples/recaptcha/recaptcha_v2_proxy.js)            |
| reCAPTCHA v2 Enterprise | `RecaptchaV2EnterpriseProxyless` / `RecaptchaV2Enterprise`   | [Example](examples/recaptcha/recaptcha_v2_enterprise_proxyless.js) | [Example](examples/recaptcha/recaptcha_v2_enterprise_proxy.js) |
| reCAPTCHA v3            | `RecaptchaV3Proxyless`                                       | [Example](examples/recaptcha/recaptcha_v3.js)                      | Not applicable                                                 |
| Turnstile widget        | `TurnstileProxyless` / `Turnstile`                           | [Example](examples/cloudflare/turnstile_proxyless.js)              | [Example](examples/cloudflare/turnstile_proxy.js)              |
| Cloudflare Challenge    | `TurnstileProxyless` / `Turnstile`                           | [Example](examples/cloudflare/turnstile_challenge_proxyless.js)    | [Example](examples/cloudflare/turnstile_challenge_proxy.js)    |
| Yandex SmartCaptcha     | `YandexSmartCaptchaTaskProxyless` / `YandexSmartCaptchaTask` | [Example](examples/yandex/yandex_smartcaptcha_proxyless.js)        | [Example](examples/yandex/yandex_smartcaptcha_proxy.js)        |
| GeeTest v3              | `GeeTestProxyless` / `GeeTest`                               | [Example](examples/geetest/geetest_v3_proxyless.js)                | [Example](examples/geetest/geetest_v3_proxy.js)                |
| GeeTest v4              | `GeeTestProxyless` / `GeeTest`                               | [Example](examples/geetest/geetest_v4_proxyless.js)                | [Example](examples/geetest/geetest_v4_proxy.js)                |
| Friendly Captcha v1     | `FriendlyCaptchaTaskProxyless` / `FriendlyCaptchaTask`       | [Example](examples/friendly/friendly_captcha_v1_proxyless.js)      | [Example](examples/friendly/friendly_captcha_v1_proxy.js)      |
| Friendly Captcha v2     | `FriendlyCaptchaTaskProxyless` / `FriendlyCaptchaTask`       | [Example](examples/friendly/friendly_captcha_v2_proxyless.js)      | [Example](examples/friendly/friendly_captcha_v2_proxy.js)      |
| Tencent                 | `TencentTaskProxyless` / `TencentTask`                       | [Example](examples/tencent/tencent_proxyless.js)                   | [Example](examples/tencent/tencent_proxy.js)                   |

Image tasks use local files and need no target URL, sitekey or proxy:

| Scenario                                      | SDK task class                       | Example                                                                                    |
| --------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------ |
| a text CAPTCHA                                | `ImageToText`                        | [image_to_text_text.js](examples/image/image_to_text_text.js)                              |
| a math CAPTCHA                                | `ImageToText`                        | [image_to_text_math.js](examples/image/image_to_text_math.js)                              |
| a text CAPTCHA using a selected language pool | `ImageToText`                        | [image_to_text_language_pool.js](examples/image/image_to_text_language_pool.js)            |
| a fruit-click CAPTCHA                         | `CoordinatesTask`                    | [coordinates_fruit.js](examples/coordinates/coordinates_fruit.js)                          |
| a traffic-light CAPTCHA                       | `CoordinatesTask`                    | [coordinates_traffic_lights.js](examples/coordinates/coordinates_traffic_lights.js)        |
| Yandex ordered-image clicks                   | `YandexSmartCaptchaImageTask`        | [yandex_smartcaptcha_image.js](examples/yandex/yandex_smartcaptcha_image.js)               |
| Yandex Kaleidoscope                           | `YandexSmartCaptchaKaleidoscopeTask` | [yandex_smartcaptcha_kaleidoscope.js](examples/yandex/yandex_smartcaptcha_kaleidoscope.js) |
| SDK debug logging                             | `ImageToText`                        | [debug_mode.js](examples/debug/debug_mode.js)                                              |

| Account operation | Example                                           |
| ----------------- | ------------------------------------------------- |
| Get balance       | [get_balance.js](examples/account/get_balance.js) |

See [RUNNING.md](RUNNING.md) for all commands, optional settings and result formats.

## Reference images

All 9 original CAPTCHA images are preserved byte for byte in `assets/captchas/`; the banner stays
in `assets/`. Three matching Yandex assets come from the
[SDK 2.1.0 examples](https://github.com/captcha-solver-api/javascript-sdk/tree/v2.1.0/examples/assets).
Their hashes are recorded in [assets.sha256](tests/fixtures/assets.sha256).

The fruit example uses `fruit-click.png`, which matches its green-apple instruction. The legacy
street-sign grid (`coordinates-captcha.png`), digits image and combined Yandex sample are retained.
The Yandex main image uses `.jpg` because the SDK's source `.png` contains JPEG bytes.

Keep images, instructions and Kaleidoscope steps from the same challenge together. The captured
Yandex instruction is 480x80 and Kaleidoscope image is 592x356; the
[API reference](https://captcha-solver.com/en/docs/methods) lists 480x180 and 320x180 respectively.
Use fresh matched captures for a real integration. Offline tests do not establish live acceptance.

## Development

See [DEVELOPMENT.md](DEVELOPMENT.md) for checks and the Node 22/24/26 CI matrix.

```bash
npm run check
npm test
```

## Build Faster with AI

Give [`llms.txt`](https://captcha-solver.com/llms.txt) to your AI assistant so it
uses the current API parameters and solution format while adapting these
JavaScript examples to your page.

```text
Read https://captcha-solver.com/llms.txt and adapt the matching JavaScript example
from this repository to my target page: [describe the page and CAPTCHA].
Show how to collect the required parameters and apply the returned solution.
```

## Useful Links

- [Python SDK](https://github.com/captcha-solver-api/python-sdk)
- [JavaScript SDK](https://github.com/captcha-solver-api/javascript-sdk)
- [Python examples](https://github.com/captcha-solver-api/python-examples)
- [Selenium Python examples](https://github.com/captcha-solver-api/captcha-solver-selenium-python-examples)
- [Cloudflare Turnstile Puppeteer Demo](https://github.com/captcha-solver-api/cloudflare-turnstile-puppeteer-demo)
- [Tencent CAPTCHA automation examples](https://github.com/captcha-solver-api/How-to-Automate-Tencent-CAPTCHA)

## License

MIT. See [LICENSE.md](LICENSE.md).

# Development

Use Node.js 22+ and the published JavaScript SDK 2.1.0+. Task classes, parameters and client settings
come from the [SDK examples](https://github.com/captcha-solver-api/javascript-sdk/tree/main/examples).
Keep the family layout and matching `How it works` / `STEP-*` comments used in cURL and Python examples.

Each file prepares inputs, creates one SDK task, awaits `solve()` once and prints its solution.
Balance calls `getBalance()` once. Keep the SDK call and fields visible; add no CLI, task validators,
HTTP/polling clients, error wrappers, retries or shared runtime task helpers.

## Checks

```bash
npm ci
npm run check
npm test
npm audit
```

On PowerShell use `npm.cmd` if script execution policy blocks `npm.ps1`. Use `npm run format`
to apply formatting. `npm run check` checks formatting, syntax and structure without executing examples.

Tests run real scripts with the installed SDK in an isolated path containing spaces, from a foreign
working directory. A test-only preload replaces fetch and blocks native HTTP/TCP connections.
Synthetic responses exercise complete typed payloads, one task, result output, SDK error propagation,
optional script URLs, proxy credentials, local paths and paired image bytes. No API key, external
CAPTCHA page or paid request is used; the owner's `.env` is never read.

Fixture validation requires complete script coverage before execution. Response/asset contracts have
negative regressions so malformed fixtures, empty tokens, incomplete results and changed images fail.
CI checks Node 22, 24 and 26 without account secrets.

Examples execute when loaded: use `node --check` or the test harness to inspect them safely.
Running or importing a configured example normally creates a paid task.

Keep README, RUNNING, `.env.example` and fixtures aligned. Preserve original image bytes and paired
instructions/steps. Review the diff and stage explicit paths. Keep credentials, live results, private
targets, local plans and temporary tools outside commits. Use short English Conventional Commits.

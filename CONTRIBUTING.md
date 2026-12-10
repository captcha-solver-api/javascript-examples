# Contributing

Create a feature branch from the current main. Use [README.md](README.md) for the example index,
[RUNNING.md](RUNNING.md) for settings/commands and [DEVELOPMENT.md](DEVELOPMENT.md) for checks.

- Put standalone SDK examples in `examples/<family>/`, separating proxyless/proxy and image scenarios.
- Match task classes, parameters and client settings to the current JavaScript SDK examples.
- Keep one SDK call visible, with short matching `How it works` / `STEP-*` comments and a solution sample.
- Leave creation, polling, validation, timeouts and errors to the SDK.
- Update the index, run instructions, environment template and request fixtures together.
- Preserve source images and their instruction/step pairing.
- Run formatting/syntax checks and the complete offline suite before committing.
- Use only synthetic transport in tests. Live paid checks need explicit authorization.
- Keep credentials, live results, private targets, local plans and temporary tools out of Git.

Push the branch and open a PR with a short English description and checks actually performed.
An SDK solution and target-page acceptance are separate validation stages.

# Contributing

Thank you for helping improve Clipboard Interop Lab.

## Contribution rules

- Keep v0.1.0 Firefox-only and macOS-only in documentation and reports.
- Add a fixture and a focused test for each new compatibility behavior.
- Use fictional data; never commit real clipboard content or screenshots.
- Do not add telemetry, remote uploads, arbitrary network calls, or clipboard history.
- Keep normal webpage measurements separate from extension-privileged behavior.
- Label permission, focus, and automation failures separately from content loss.
- Preserve the system clipboard warning and cleanup behavior.

## Checks

```bash
npm ci
npm test
npm run typecheck
npm run build
npm run lint:extension
npm run test:fixtures
```

The real Firefox matrix requires a local geckodriver and is not run by pull-request CI. Any real report included in a pull request must contain fictional data and be reviewed for local paths.

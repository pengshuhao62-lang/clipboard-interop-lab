# Clipboard Interop Lab

Clipboard Interop Lab is a Firefox-first test extension and local test harness for measuring what happens to text, HTML, links, tables, images, Unicode, and line breaks during copy and paste.

It is a test laboratory, not a clipboard manager. It does not clean, synchronize, search, or keep a history of the clipboard.

## v0.1.0 scope

- Firefox Desktop on macOS;
- Firefox Clipboard API tests;
- real `Command+C` / `Command+V` tests driven through an isolated Firefox profile;
- 30 deterministic fictional fixtures;
- plain text, HTML, links, lists, tables, PNG, Unicode, Emoji, and safe HTML-sanitization cases;
- an English and Simplified Chinese sidebar;
- JSON and Markdown reports;
- no extension `clipboardRead` or `clipboardWrite` privilege for the main webpage measurements.

This release does not report Safari, Chrome, Edge, Windows, Linux, mobile Firefox, or arbitrary desktop applications. The architecture leaves room for future browser adapters.

## What problem does it solve?

Copy and paste can silently change data. A bold paragraph may become plain text, a table may lose its structure, a link may disappear, an image may be omitted, or Unicode line breaks may change. Clipboard Interop Lab repeats controlled synthetic cases and records the observed representations so that browser and web-editor maintainers can reproduce compatibility changes.

## Important clipboard warning

The real test mode temporarily replaces the system clipboard with fictional test data. The original clipboard is not read and cannot be restored. When the run ends, the harness attempts to clear the test data. Do not start a real run while the clipboard contains something important.

The extension never stores clipboard history, full clipboard text, or image bytes. Reports contain lengths, hashes, MIME types, and structural counts instead of raw content.

## Install for local development

The project requires Node.js 20 or newer and npm.

```bash
npm ci
npm run build
npm run lint:extension
npm run package:extension
```

The generated Firefox package is written to `artifacts/clipboard-interop-lab-0.1.0.xpi`. The `dist/`, `artifacts/`, `lab/`, and `node_modules/` directories are local-only and ignored by Git.

## Use the extension manually

Start the local fixture server:

```bash
npm run build
npm run serve:test
```

Load `dist/manifest.json` temporarily from Firefox's `about:debugging` page. Open the extension sidebar, then open the local test page at:

```text
http://127.0.0.1:4173/test-pages/index.html
```

The page's buttons require a visible user interaction for Clipboard API operations. The sidebar can show the fixture list and run state; the page provides the actual test controls.

## Run the automated Firefox matrix

Install the matching ARM64 `geckodriver` outside this repository and set `GECKODRIVER` to its path. The runner creates a disposable Firefox profile and only opens the project's local test page.

```bash
npm run build
GECKODRIVER=/path/to/geckodriver npm run test:firefox
```

The local report is written to `lab/runs/run.json` and `lab/runs/run.md`. It contains 60 cases: 30 Clipboard API cases and 30 keyboard copy/paste cases.

## Report statuses

- `passed`: the measured representation matched the fixture expectation;
- `content-loss`: plain text, a link, a table, or an image was missing or changed;
- `format-changed`: HTML or an optional MIME representation changed;
- `permission-blocked`: Firefox required focus, activation, or permission that the run did not have;
- `automation-failed`: the WebDriver could not perform the requested action;
- `test-error`: the local test page or harness failed;
- `manual-review`: the result needs a human check.

Permission or automation failures are not automatically browser bugs. Results must be interpreted alongside Firefox and macOS versions, focus state, user activation, and receiver type.

## Development checks

```bash
npm test
npm run typecheck
npm run build
npm run lint:extension
npm run test:fixtures
```

The regular CI workflow runs unit tests, fixture reproducibility checks, build, and extension lint. The real Firefox matrix is a separate manual macOS workflow and does not run for every pull request.

## Privacy and security

Clipboard Interop Lab has no backend, account system, analytics, telemetry, AI dependency, or remote API. It serves only local static fixtures and does not inspect the clipboard before the user starts a test. See [PRIVACY.md](PRIVACY.md), [SECURITY.md](SECURITY.md), and [MANUAL_REVIEW.md](MANUAL_REVIEW.md).

## License

The source code is released under the MIT License. The fictional fixture data is dedicated to the public domain under CC0-1.0. See [ATTRIBUTIONS.md](ATTRIBUTIONS.md).

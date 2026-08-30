# Security Policy

## Scope

Security reports are welcome for the Firefox extension, local test server, fixture generator, browser runner, HTML sanitization, report redaction, and packaging configuration.

Please do not include passwords, tokens, private clipboard dumps, private screenshots, or confidential browser data in a public issue.

## Security boundaries

The project:

- uses fictional fixtures only;
- uses a loopback-only static server;
- does not fetch remote resources during tests;
- does not read the pre-test clipboard;
- does not persist clipboard history;
- uses inert DOM parsing and an allowlist before rendering fixture HTML;
- uses an isolated Firefox profile for automation;
- uses child-process argument arrays rather than shell command strings;
- does not execute fixture content as code;
- does not publish raw clipboard content in reports.

The test intentionally changes the system clipboard after the user starts it. This is documented and must be treated as a user-visible side effect.

## Reporting

For a security-sensitive issue, use a private GitHub Security Advisory when available. Otherwise open a minimal issue that omits sensitive data and describes the affected version, command, and expected behavior.

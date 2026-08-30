# Privacy

Clipboard Interop Lab is a local test tool.

- It does not have a backend server or account system.
- It does not upload clipboard data, fixtures, reports, or browser history.
- It does not read the clipboard before a test begins.
- It uses only fictional fixture content.
- It does not store clipboard history or full clipboard content.
- Reports use lengths, hashes, MIME types, and structural counts.
- The original system clipboard is not backed up or restored.
- The test harness attempts to clear its synthetic clipboard data after a run.
- The extension does not request `clipboardRead` or `clipboardWrite` for the main webpage measurements.
- No analytics, telemetry, AI, remote API, or third-party network request is included.

The local automated run temporarily writes synthetic data to the system clipboard. Users should not start it while the clipboard contains important content. Local reports may still reveal the test environment and should be reviewed before publication.

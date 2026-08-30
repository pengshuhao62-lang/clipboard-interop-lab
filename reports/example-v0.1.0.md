# Clipboard Interop Lab report

Browser: Firefox 154.0.1
Platform: macOS 15.5 (arm64)

This report contains hashes and structural observations only. It does not contain clipboard text or image bytes.

## Summary

| Status | Cases |
| --- | ---: |
| total | 60 |
| passed | 28 |
| content loss | 24 |
| format changed | 7 |
| permission blocked | 1 |
| automation failed | 0 |
| test error | 0 |
| manual review | 0 |

## Cases

| Fixture | Mode | Target | Status | Differences |
| --- | --- | --- | --- | ---: |
| plain-text-01 | async-clipboard-api | clipboard-api | passed | 0 |
| plain-text-01 | keyboard-copy-paste | textarea | passed | 0 |
| plain-text-02 | async-clipboard-api | clipboard-api | passed | 0 |
| plain-text-02 | keyboard-copy-paste | textarea | passed | 0 |
| plain-text-03 | async-clipboard-api | clipboard-api | passed | 0 |
| plain-text-03 | keyboard-copy-paste | textarea | passed | 0 |
| plain-text-04 | async-clipboard-api | clipboard-api | passed | 0 |
| plain-text-04 | keyboard-copy-paste | contenteditable | passed | 0 |
| plain-text-05 | async-clipboard-api | clipboard-api | passed | 0 |
| plain-text-05 | keyboard-copy-paste | contenteditable | passed | 0 |
| plain-text-06 | async-clipboard-api | clipboard-api | passed | 0 |
| plain-text-06 | keyboard-copy-paste | contenteditable | passed | 0 |
| rich-text-01 | async-clipboard-api | clipboard-api | passed | 0 |
| rich-text-01 | keyboard-copy-paste | contenteditable | content-loss | 1 |
| rich-text-02 | async-clipboard-api | clipboard-api | passed | 0 |
| rich-text-02 | keyboard-copy-paste | contenteditable | content-loss | 1 |
| rich-text-03 | async-clipboard-api | clipboard-api | passed | 0 |
| rich-text-03 | keyboard-copy-paste | contenteditable | passed | 0 |
| rich-text-04 | async-clipboard-api | clipboard-api | passed | 0 |
| rich-text-04 | keyboard-copy-paste | contenteditable | content-loss | 1 |
| rich-text-05 | async-clipboard-api | clipboard-api | passed | 0 |
| rich-text-05 | keyboard-copy-paste | contenteditable | content-loss | 1 |
| rich-text-06 | async-clipboard-api | clipboard-api | passed | 0 |
| rich-text-06 | keyboard-copy-paste | contenteditable | content-loss | 1 |
| rich-text-07 | async-clipboard-api | clipboard-api | passed | 0 |
| rich-text-07 | keyboard-copy-paste | contenteditable | content-loss | 1 |
| rich-text-08 | async-clipboard-api | clipboard-api | passed | 0 |
| rich-text-08 | keyboard-copy-paste | contenteditable | content-loss | 1 |
| table-list-01 | async-clipboard-api | clipboard-api | passed | 0 |
| table-list-01 | keyboard-copy-paste | contenteditable | content-loss | 1 |
| table-list-02 | async-clipboard-api | clipboard-api | format-changed | 1 |
| table-list-02 | keyboard-copy-paste | contenteditable | content-loss | 2 |
| table-list-03 | async-clipboard-api | clipboard-api | passed | 0 |
| table-list-03 | keyboard-copy-paste | contenteditable | content-loss | 1 |
| table-list-04 | async-clipboard-api | clipboard-api | passed | 0 |
| table-list-04 | keyboard-copy-paste | contenteditable | content-loss | 1 |
| table-list-05 | async-clipboard-api | clipboard-api | format-changed | 1 |
| table-list-05 | keyboard-copy-paste | contenteditable | content-loss | 2 |
| table-list-06 | async-clipboard-api | clipboard-api | format-changed | 1 |
| table-list-06 | keyboard-copy-paste | contenteditable | content-loss | 2 |
| image-01 | async-clipboard-api | clipboard-api | content-loss | 1 |
| image-01 | keyboard-copy-paste | contenteditable | content-loss | 2 |
| image-02 | async-clipboard-api | clipboard-api | content-loss | 1 |
| image-02 | keyboard-copy-paste | contenteditable | content-loss | 2 |
| image-03 | async-clipboard-api | clipboard-api | content-loss | 1 |
| image-03 | keyboard-copy-paste | contenteditable | content-loss | 2 |
| image-04 | async-clipboard-api | clipboard-api | content-loss | 1 |
| image-04 | keyboard-copy-paste | contenteditable | content-loss | 2 |
| mixed-01 | async-clipboard-api | clipboard-api | passed | 0 |
| mixed-01 | keyboard-copy-paste | contenteditable | content-loss | 1 |
| mixed-02 | async-clipboard-api | clipboard-api | format-changed | 1 |
| mixed-02 | keyboard-copy-paste | contenteditable | format-changed | 1 |
| mixed-03 | async-clipboard-api | clipboard-api | passed | 0 |
| mixed-03 | keyboard-copy-paste | contenteditable | content-loss | 1 |
| mixed-04 | async-clipboard-api | clipboard-api | permission-blocked | 1 |
| mixed-04 | keyboard-copy-paste | contenteditable | content-loss | 2 |
| security-01 | async-clipboard-api | clipboard-api | format-changed | 1 |
| security-01 | keyboard-copy-paste | contenteditable | passed | 0 |
| security-02 | async-clipboard-api | clipboard-api | passed | 0 |
| security-02 | keyboard-copy-paste | contenteditable | format-changed | 1 |

## Limitations

- This v0.1.0 report covers Firefox Desktop on macOS only.
- Clipboard permissions, focus, user activation, and receiver behavior can affect results.
- An automated result is not a universal statement about every Firefox version or webpage.

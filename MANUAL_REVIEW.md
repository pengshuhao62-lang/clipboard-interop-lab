# Manual Review Checklist

Automated clipboard observations are not a universal statement about every Firefox version, web editor, operating system, or user gesture. For a result that matters, record:

- Firefox version and macOS version;
- fixture ID and test mode;
- receiver type;
- available MIME types;
- whether the page had focus and a trusted user activation;
- whether the copy event fired;
- whether the paste event exposed text, HTML, image, and URI data;
- whether the receiving editor intentionally sanitized or transformed HTML;
- whether a permission prompt appeared;
- whether the result is content loss, formatting change, a format limitation, or automation failure;
- whether the case should be manually repeated by a human;
- whether a minimal upstream issue or regression fixture should be prepared.

Never publish a private clipboard value or screenshot. Use the fictional fixtures or a carefully redacted reproduction.

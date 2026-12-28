# Verification - Graphite + Amber (v4)

## Result

65 of 65 targeted checks passed in Chromium 144.0.7559.96.

## Method and scope

The standalone HTML was rendered in-memory using Playwright `set_content`.
The test environment restricts navigation to local files and localhost, so
file-URL and HTTP hosting paths were not browser-tested. No public deployment
was performed. This is not a full accessibility, security or cross-browser audit.

Viewport widths: 320, 375, 390, 768, 1024, 1280, 1440, 1920 pixels.
Both collapsed and expanded project layouts were checked for horizontal overflow.

Tests covered the graphite, amber and silver palette; the mobile menu; project
filters and accordions; the resume viewer; an actual resume download and byte
comparison with the uploaded Word document; the smoke-check report download;
valid, invalid and malformed JSON; both pipeline outcomes; keyboard quick
navigation; reduced motion; the animation toggle; contact-link hover colors;
and selected text/background contrast pairs. No browser JavaScript errors or
external HTTP requests occurred during these tests.

## Content integrity

The page's visible text is identical to v3 except for the revision marker.
`resume-data.js`, `config.js` and the original DOCX are byte-for-byte unchanged.
The standalone preview embeds the same original DOCX and downloads it intact.

## Limits

Not checked in Firefox, Safari or on physical devices. Contrast checks cover
selected palette pairs, not every possible state or accessibility criterion.
Test cases and results are listed in `test-results.json`.

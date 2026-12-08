# Browser test runner setup

## Environment

- Node.js: `v26.14.0`
- Playwright: `@playwright/test` `^1.65.2`
- Browser: installed Google Chrome, selected from `%LOCALAPPDATA%` by `playwright.config.js`; override with `CHROME_PATH` if needed.
- Install dependencies with `npm install`.
- Start the local app server in one terminal with `node test-server.js`.
- Run browser tests in another terminal with `npm run test:e2e`.

## Setup smoke check — 2026-12-07

- Started the local static server and ran the Playwright smoke test using the installed Chrome executable.
- Verified the Procurement Overview document title and visible Overview page heading.
- Result: 1 test passed.
- The first run exposed a Chrome path mismatch and a test assertion that expected the app title to be a heading. The config now resolves the per-user Chrome path, and the test checks the actual page heading.

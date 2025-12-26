Playwright workspace

This folder contains a minimal Playwright Test workspace.

Quick start (PowerShell):

# install dependencies
npm install

# install Playwright browsers (may download large binaries)
npx playwright install

# run tests
npm test

Notes:
- Tests live in the `tests` directory.
- Configuration is in `playwright.config.ts`.
- Use `npm run test:headed` to run with headed browsers.

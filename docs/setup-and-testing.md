# Setup and testing

## Prerequisites

- Node.js `>= 24.0.0` (24 LTS)
- pnpm `11.25.0` — the repository pins it via the `packageManager` field; corepack supplies it automatically:

```bash
corepack enable              # once, if corepack is not active
corepack pnpm --version      # → 11.25.0
```

Every command below is written as `corepack pnpm …`; substitute `pnpm` if it is already on your PATH at the pinned version.

> pnpm is isolated to this repository — other projects on your machine are not modified (details in the [README](../README.md#setup)).

## Install

```bash
git clone https://github.com/zazzcode/vuln-nextjs.git
cd vuln-nextjs
corepack pnpm install
```

CI installs with `--frozen-lockfile`.

The MongoDB scenarios need a `mongod` binary. `mongodb-memory-server` downloads MongoDB 8.2.6 (about 80 MB) at the first MongoDB request; run `corepack pnpm test` once to fetch it before `test:api`. Its install script is switched off in `pnpm-workspace.yaml`, so an install alone downloads no binary.

## Run the lab

Main app (Pages Router, port 3000):

```bash
corepack pnpm dev            # development
corepack pnpm build && corepack pnpm start   # production build
```

React2Shell fixture (App Router, port 3001):

```bash
corepack pnpm build:react2shell && corepack pnpm start:react2shell
```

Both bind `127.0.0.1` only. Browse the scenario index at `http://127.0.0.1:3000/vulnerabilities`.

## Tests

| Command | Requires | Proves |
| --- | --- | --- |
| `corepack pnpm test` | nothing (handlers load directly) | Vitest unit suite: every API handler, and catalog/docs/path consistency |
| `corepack pnpm lint` | nothing | ESLint across pages, components, lib, tests, scripts |
| `corepack pnpm test:api` | built + started main app | Playwright **API** suite (`request` fixture — no browser binary needed): every registered route, SSR markup, redirect headers, every page route |
| `corepack pnpm test:browser` | built main app + Chromium binary | Playwright/Chromium (separate suite from the API tests): page behaviour in a real browser |
| `corepack pnpm test:react2shell` | built + started fixture | Runtime probe of the running fixture |
| `corepack pnpm audit:check` | install only | `pnpm audit --prod --json` output matches the committed snapshot `tests/expected-audit.json` |
| `corepack pnpm audit:update` | install only | Re-snapshot the audit output after reviewing a deliberate change |
| `corepack pnpm scenario:check` | install only | Every catalog-registered route exists and its content hash matches `tests/expected-hashes.json`, and `tests/expected-scanner-findings.json` matches the catalog |
| `corepack pnpm scenario:update` | install only | Re-snapshot the hashes and the generated export after a reviewed scenario change |
| `corepack pnpm audit:lab` | install only | Raw human-readable audit (exits nonzero when it reports an advisory) |

The API suite (`test:api`) never launches a browser, so it runs without that download; only the browser suite needs the Chromium binary:

```bash
corepack pnpm exec playwright install chromium
```

### The raw audit

`corepack pnpm audit --prod` exits nonzero when it reports an advisory. There is no assertion script per advisory: `audit:check` compares the output with the committed snapshot. After a reviewed dependency change, run `audit:update` and commit the snapshot with that change.

## CI

`.github/workflows/ci.yml` runs the full matrix on every push and pull request: frozen install → lint → unit tests → builds → Playwright API tests (no browser) → Chromium install → browser tests (separate step) → React2Shell runtime probe, plus an informational (non-blocking) `pnpm audit --prod` so its findings stay visible. `audit:check` runs in a separate job, because new upstream advisories change its result at any time and must not stop the tests. All required checks are expected green.

## Resetting state

`POST /api/lab/reset` (button on the SQL/XSS pages) drops and re-seeds every table on the in-memory PGlite instance, including recovery from stacked-query `DROP TABLE`. Each server process owns an independent database; restarting the server is also a reset.

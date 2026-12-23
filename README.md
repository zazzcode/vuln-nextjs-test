# Zazzles vulnerability lab

A Next.js lab used with **SAST and SCA tools**. It has two applications: the main lab (Pages Router) and a separate App Router fixture. Every scenario has a stable ID, documentation and automated tests.

> ⚠️ Run this application only in isolated local environments against synthetic data. Never deploy or expose it. Both apps bind `127.0.0.1` only.

## Attribution and license

Expanded from Eric / e-tang's [nextjs-vulsite](https://github.com/e-tang/nextjs-vulsite) — credit for the original scenarios and documentation belongs to the original author (see Git history and the footer of every lab page). This fork adds SQL (PGlite), XSS and MongoDB scenarios, the React2Shell fixture, an automated test suite, CI, and per-scenario documentation. MIT licensed — see [LICENSE](LICENSE).

## Setup

Requires Node.js `>= 24.0.0` (24 LTS) (see `engines`). pnpm is pinned via `packageManager` and supplied by corepack:

```bash
git clone https://github.com/zazzcode/vuln-nextjs.git
cd vuln-nextjs
corepack enable            # once, puts the pinned pnpm on PATH
pnpm install
pnpm exec playwright install chromium   # once, for the browser test suite
```

pnpm is project-scoped: packages live in a global content-addressable store and are hard-linked into this repository's `node_modules` only. Other projects on your machine are not affected. Lab credentials are synthetic (`alice / alice-lab-only`, `admin / admin-lab-only`); `POST /api/lab/reset` re-seeds the in-memory databases at any time. The MongoDB scenarios download a `mongod` binary once, at the first MongoDB request (about 80 MB).

## Run

```bash
pnpm dev                                 # main lab, http://127.0.0.1:3000
pnpm build:react2shell && pnpm start:react2shell   # App Router fixture, http://127.0.0.1:3001
```

For production-mode testing (what CI does): `pnpm build && pnpm start`. Both apps bind `127.0.0.1` only — browse the scenario index at [http://127.0.0.1:3000/vulnerabilities](http://127.0.0.1:3000/vulnerabilities).

## Tests

| Command | Proves |
| --- | --- |
| `pnpm test` | Vitest unit suite — handlers import directly against real in-memory PGlite and MongoDB |
| `pnpm test:api` | Playwright **API** suite (`request` fixture — no browser needed) against the running server: every registered route, SSR markup, redirect headers, route sweep |
| `pnpm test:browser` | Playwright/Chromium (separate suite, needs `playwright install chromium` once) — page behaviour in a real browser |
| `pnpm test:react2shell` | Runtime probe of the running App Router fixture |
| `pnpm audit:check` | `pnpm audit --prod` output matches the committed snapshot `tests/expected-audit.json` |
| `pnpm scenario:check` | Every catalog-registered route matches the committed hash manifest `tests/expected-hashes.json`, and the generated export `tests/expected-scanner-findings.json` is in sync with the catalog |
| `pnpm lint` | ESLint across pages, components, lib, tests, scripts |

`pnpm audit --prod` itself exits nonzero when it reports an advisory. `audit:check` compares its output with the committed snapshot: drift fails until you inspect it and run `pnpm audit:update`. Likewise, scenario sources cannot silently change: run `pnpm scenario:update` only after reviewing a deliberate change.

### Offline scanner fixtures

The TypeScript text files under `tests/scanner/fixtures/` are for offline scans. They add no runnable
lab endpoints. [Run the scanner regressions](tests/scanner/README.md).

Full details: [docs/setup-and-testing.md](docs/setup-and-testing.md).

## Documentation

- [docs/README.md](docs/README.md) — documentation index
- [docs/architecture.md](docs/architecture.md) — workspace, data layer, test layers
- [docs/adding-scenarios.md](docs/adding-scenarios.md) — how to add a scenario

## Repository layout

```
├── pages/                  # main lab (Pages Router, Next 13)
│   ├── api/sql/{safe,unsafe}/   # SQL routes (PGlite)
│   ├── api/mongo/          # MongoDB routes (native driver)
│   ├── api/secure/         # command and file routes
│   ├── xss/{safe,unsafe}/  # markup rendering pages
│   └── vulnerable/, secure/
├── targets/react2shell/    # next@15.0.4 App Router fixture
├── lib/catalog.json        # scenario metadata (single source of truth)
├── tests/unit/             # Vitest
├── tests/browser/          # Playwright
├── scripts/                # HTTP, RSC, audit + integrity checks
└── docs/                   # this documentation
```

## CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push and PR: frozen install → lint → unit tests → scenario check → builds → API tests → browser tests → React2Shell runtime probe, plus a non-blocking raw audit for visibility. `audit:check` is a separate job, because new upstream advisories change its result at any time and must not stop the tests. All required checks are expected green.

## AI coding agents

Hosted assistants from some closed-model providers (Claude, ChatGPT/GPT) frequently decline, hedge, or stop partway through defensive-security work, which makes them a poor fit for maintaining the lab.

**Recommended:** use an agent built on Z.ai **GLM**, or another open-source/open-weight model (self-hosted or via an open-weight coding plan). They sustain the full workflow here without policy interruptions, and self-hosting keeps everything on your own infrastructure.

Whatever agent you use, point it at [`AGENTS.md`](AGENTS.md) first: it contains the safety rules, the testing workflow, and the checklist for adding a scenario.

## Contributing

Contributions that add or refine scenarios are welcome. The process keeps every change reviewable:

1. **Set up** — follow [Setup](#setup) above; `pnpm test` should pass before you change anything.
2. **Branch** — work on a feature branch; `main` stays reproducible. Agents: see [`AGENTS.md`](AGENTS.md).
3. **Build the scenario** — follow [docs/adding-scenarios.md](docs/adding-scenarios.md): catalog entry, documentation with verified commands (Burp Suite / Postman / curl), and tests (unit + HTTP; browser for client-side code).
4. **Move the snapshots with your change** — `pnpm scenario:update` and/or `pnpm audit:update` after review, committed together with the source change that justifies them. A manifest update with no corresponding source change will not pass review.
5. **Verify locally before opening a PR** — `pnpm lint && pnpm test && pnpm scenario:check && pnpm audit:check`, then the server probes (`pnpm build && pnpm start &`, `pnpm test:api && pnpm test:browser`, and the fixture probe). CI runs the same set.

Issues documenting scanner false positives/negatives (with tool name and version) are especially useful — they drive the next scenarios.

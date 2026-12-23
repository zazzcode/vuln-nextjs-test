# Architecture

## Workspace layout

The repository is a pnpm workspace with two separate Next.js applications:

| Package | Path | Router | Next.js / React | Port | Role |
| --- | --- | --- | --- | --- | --- |
| `zazzles-vuln-lab` | repository root | Pages Router | 13.4.19 / 18.2.0 | 3000 | Main lab |
| `@zazzles/react2shell` | `targets/react2shell` | App Router (RSC) | 15.0.4 / 19.0.0 | 3001 | React2Shell fixture |

The main app uses Next.js 13 / Pages Router because the original upstream scenarios were written for it; a migration would change the source locations the SAST tools are tested against. The React2Shell fixture uses the App Router with Server Actions.

Both apps bind `127.0.0.1` only. The lab is for local, isolated testing.

## Data layer

- SQL scenarios use [PGlite](https://github.com/electric-sql/electric-pglite) (`@electric-sql/pglite`, WASM, in-process, **no persistence**, no database service).
- `lib/database.cjs` owns one global initialization promise per server process (survives dev reloads). Each test process gets its own instance.
- Seeded synthetic data: users `admin / admin-lab-only` and `alice / alice-lab-only`, two public products, one hidden `Internal prototype`, one note, and two guestbook comments.
- The users table has a `password_demo` plaintext column and a salted scrypt hash. The logins are lab-only, not production authentication. No sessions or cookies are created.
- MongoDB scenarios use the native `mongodb` driver with `mongodb-memory-server`. `lib/mongo.cjs` starts one `mongod` per server process on loopback at the first MongoDB request and keeps synthetic data in memory. The binary (MongoDB 8.2.6, about 80 MB) is downloaded once.
- The second MongoDB batch (`pages/api/workshop/`) uses the same `mongod` through a connection of its own: `lib/workshop/client.js` takes the address from `mongo.serverUri()`, and `lib/workshop/seed.js` seeds the `zazzles_workshop` database (two people, three parts, two loans) once per process.
- `POST /api/lab/reset` drops and re-seeds all tables on the same instance, and re-seeds both MongoDB databases (`zazzles_lab`, `zazzles_workshop`) when the server is running. It is unauthenticated lab tooling.

`next.config.js` marks `@electric-sql/pglite` as a server webpack external so its WASM assets load from the installed package instead of being bundled.

## Catalog-driven UI

`lib/catalog.json` is the single source of truth for scenarios: stable IDs, source and safe-control paths, routes, data flow, and test references. `/vulnerabilities` and the home page render it directly, and `tests/unit/catalog.test.mjs` enforces that every referenced file exists and that each documentation page covers its scenario IDs.

## Test layers

| Layer | Runner | Files | Proves |
| --- | --- | --- | --- |
| Unit (API handlers, real PGlite and in-memory MongoDB) | Vitest | `tests/unit/*.test.mjs` | Handlers import directly — no server, no VM transform |
| API integration | Playwright (`request` fixture, no browser) | `tests/api/lab.api.test.mjs` | Running production server: full request/response cycles for every registered route, SSR output, redirect headers, route sweep |
| Browser execution | Playwright | `tests/browser/xss.browser.test.mjs` | Page behaviour in a real browser |
| SCA visibility | `pnpm audit --prod` | — (informational) | The raw audit is for information only, so it never gates CI |
| Runtime RSC | Node | `scripts/test-react2shell.mjs` | Probes the running React2Shell fixture with an RSC request |
| Snapshots | Node | `scripts/check-audit.mjs`, `scripts/check-scenarios.mjs` | The audit output and the exact content of every catalog-registered route match committed manifests (`tests/expected-audit.json`, `tests/expected-hashes.json`, `tests/expected-scanner-findings.json`); drift fails until reviewed and re-snapshotted |
| Lint | ESLint | `pnpm lint` | Style and import health across pages, components, lib, tests, scripts |

## Upstream

Expanded from Eric / e-tang's [nextjs-vulsite](https://github.com/e-tang/nextjs-vulsite). The original scenarios are preserved (with corrected documentation); SQL, XSS, MongoDB, tests, and the React2Shell fixture were added by the Zazzles lab.

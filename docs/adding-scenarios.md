# Adding a scenario

A scenario is a set of related routes plus everything that makes them testable. Follow this checklist so the catalog tests keep the lab consistent.

## Add a source-only scanner fixture

1. Store fixture source as text under `tests/scanner/fixtures/`. Use a project layout the test
   can copy into a temporary directory for the offline scanner.
2. Keep fixture-only dependency pins in the test. Assert the scanner evidence expected from an
   affected operation and its patched or guarded control.
3. Document the test command in [tests/scanner/README.md](../tests/scanner/README.md).

The [export command](../tests/scanner/README.md#compare-scanners)
materializes the cases for other scanners. The checklist below applies to runtime scenarios.

## 1. Assign a stable ID

Format `<CATEGORY>-<number>`: `JS-`, `OS-`, `FS-`, `SQL-`, `XSS-`, `COOKIE-`, `MONGO-`, `SCA-`, `DEMO-`. IDs never change once shipped — external tool evaluations reference them.

## 2. Implement the routes

- Each route lives in its own file under the matching area (`pages/api/…`, `pages/xss/…`), following the existing layout.
- A control must accept ordinary input and keep request data as data (parameterized SQL, `execFile` argument vectors, React text nodes, exact-string allowlists). Scope its claim to one weakness; do not present it as universally secure.
- The `MONGO-` scenarios keep their inputs in a cases file and their behaviours in a matching test module. The first batch is under `pages/api/mongo/` (`lib/mongo-cases.json`, `tests/mongo-cases.mjs`); the second is under `pages/api/workshop/`, with its helpers in `lib/workshop/` (`lib/workshop-cases.json`, `tests/workshop-cases.mjs`). Keep the form of the batch you extend. The next free ID is `MONGO-058`; `tests/mongo-cases.mjs` selects MONGO-001 to MONGO-027 and `tests/workshop-cases.mjs` every later ID.
- UI pages use `components/LabLayout` and `components/ApiConsole`, and cross-link the related pages.
- Input validation (methods, types, lengths) belongs on every route.

## 3. Register it in the catalog

Add an entry to `lib/catalog.json`:

```json
{
  "id": "XSS-003",
  "title": "…",
  "status": "active",
  "scanner": "SAST",
  "cwe": "CWE-79",
  "route": "/xss/unsafe/…",
  "source": "pages/xss/unsafe/….js",
  "flow": "source → … → sink",
  "runtime": "browser | server",
  "documentation": "docs/vulnerabilities/xss.md",
  "expectedFinding": true,
  "safeControl": "pages/xss/safe/….js",
  "test": "tests/unit/….test.mjs; tests/api/lab.api.test.mjs"
}
```

The catalog test enforces: unique IDs/routes, all referenced files exist, `expectedFinding` matches `status`, documentation mentions the ID, and referenced test files exist. Explanatory pages with no sink are `status: "demonstration"`, `cwe: null`, `scanner: "none"`, `expectedFinding: false`.

## 4. Document it

Append a section to the category document in `docs/vulnerabilities/` (or create one). Every section follows the [anchor contract](README.md#anchor-contract), with **exact commands that were run**, and names its tests. Use harmless markers (`zazzles-*-marker`, arithmetic) only.

## 5. Test every route

- **Unit** (`tests/unit/*.test.mjs`): import handlers directly; assert the response to ordinary input and to hostile input.
- **HTTP** (`tests/api/lab.api.test.mjs`): repeat the cases against the running server; add page routes to the status sweep.
- **Browser** (only for runtime `browser`): extend `tests/browser/xss.browser.test.mjs` — assert the marker property after a settle window.
- **A control is tested only by an input that reaches its query.** If the control reads a key that the input lacks, a 400 proves nothing: add an input that carries the key, then break the control and confirm the test fails.

The Playwright coverage is **enforced by `tests/unit/catalog.test.mjs`**: an active SAST scenario whose runtime-appropriate suite is missing from its catalog `test` references (or no longer names the scenario ID) fails the unit suite and CI.

## 6. Dependency scenarios (SCA)

Versions are exact in `package.json`, and the lockfile stays frozen in CI. Detection is plain `pnpm audit --prod`. A dependency change moves the audit snapshot in the same commit. Never add a release that is malware.

## 7. Re-snapshot

Scenario and audit snapshots exist so that changes cannot pass unnoticed:

```bash
corepack pnpm scenario:update   # after any reviewed change to a scenario source
                                # (refreshes tests/expected-hashes.json AND
                                #  tests/expected-scanner-findings.json)
corepack pnpm audit:update      # after any reviewed dependency change
```

Commit the updated manifests together with the source change that justifies them. `tests/expected-scanner-findings.json` is generated from the catalog, never hand-edited.

## 8. Verify locally, then open a PR

```bash
corepack pnpm lint && corepack pnpm test && corepack pnpm scenario:check && corepack pnpm audit:check
corepack pnpm build && corepack pnpm start &   # then:
corepack pnpm test:api && corepack pnpm test:browser
```

CI runs the same set. Feature branches for reviewed work; the lab's own CI must stay green.

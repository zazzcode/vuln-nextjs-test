# Security policy

## What this repository is

A Next.js laboratory for testing SAST and SCA tools.

## Operational constraints

- Run only on loopback (`127.0.0.1`) in isolated environments; both apps are configured to bind nothing else.
- All data is synthetic and in-memory (PGlite and a loopback `mongodb-memory-server`, no persistence, no external database service). Credentials like `admin-lab-only` exist only for the lab scenarios.
- `POST /api/lab/reset` is unauthenticated lab tooling.
- Documentation and tests use harmless markers only (`42`, `zazzles-*-marker`, computed arithmetic).
- Never deploy, expose, or point these endpoints at real data or systems you do not own.

## Snapshot checks

So that route sources and audit results cannot change unnoticed:

- `pnpm scenario:check` — every catalog-registered route must exist and match the committed SHA-256 manifest (`tests/expected-hashes.json`).
- `pnpm audit:check` — `pnpm audit --prod --json` must match the committed snapshot (`tests/expected-audit.json`).

Both fail on drift and are re-snapshotted (`pnpm scenario:update` / `pnpm audit:update`) only after review, in the same change that justifies them. CI enforces this on every push and PR; the audit check is its own job, so a new upstream advisory never stops the tests.

## Reporting

- **Vulnerabilities** — please open an issue or contact the maintainer privately; do not test beyond your own checkout.
- **Scanner behavior** — false positives/negatives are useful issues; include the tool, version, and scenario ID.

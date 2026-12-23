# Quick start

```bash
corepack enable      # once — supplies the pinned pnpm 11.25.0
pnpm install
pnpm dev             # main lab → http://127.0.0.1:3000
```

App Router fixture (separate terminal):

```bash
pnpm build:react2shell && pnpm start:react2shell   # → http://127.0.0.1:3001
```

## Try a scenario in 60 seconds

1. Open <http://127.0.0.1:3000/sql/login>, choose a query mode and run it. **Load example input** fills in a second input.
2. Open <http://127.0.0.1:3000/mongo/mongo-001>: send the same input to each MongoDB sign-in route and compare. The first request downloads `mongod` once (about 80 MB). The second MongoDB batch starts at <http://127.0.0.1:3000/workshop/mongo-028>.
3. Browse <http://127.0.0.1:3000/vulnerabilities> for the full index.

## Run the test suite

```bash
pnpm lint             # ESLint
pnpm test             # Vitest unit suite (real PGlite and in-memory MongoDB, direct handler imports)
pnpm scenario:check   # scenario sources match the committed hash manifest
pnpm audit:check      # pnpm audit --prod matches the committed snapshot

pnpm build && pnpm start &          # then:
pnpm test:api                      # Playwright API suite (request fixture — no browser needed)

pnpm exec playwright install chromium   # once, only for the browser suite
pnpm test:browser                   # page behaviour in a real browser

pnpm build:react2shell && pnpm start:react2shell &   # then:
pnpm test:react2shell               # RSC runtime probe
```

`pnpm audit --prod` exits nonzero when it reports an advisory. `audit:check` compares against the committed snapshot instead.

## Reset the lab

`POST /api/lab/reset` (buttons on the SQL/XSS pages) re-seeds the in-memory databases. Restarting the server resets it too.

---

Details: [README](README.md) · [setup and testing](docs/setup-and-testing.md)

> ⚠️ Isolated local use only, synthetic data only.

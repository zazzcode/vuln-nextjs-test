# Module: React2Shell — remediated (was CVE-2025-66478, CWE-502)

This was the lab's **SCA** scenario: a flaw in a pinned third-party runtime
(`next`), not in application code. The dependency has been upgraded, so the
scenario is now a **demonstration** of the remediated state rather than an
expected finding.

## Contents

| Scenario | What it is now | History |
| --- | --- | --- |
| [SCA-001 · React2Shell](#sca-001) | [remediated](#sca-001-agent) | [what it was](#sca-001-history) · [how it was fixed](#sca-001-fix) · [tests](#sca-001-tests) |

---

<a id="sca-001"></a>
## SCA-001 · React2Shell (remediated)

<a id="sca-001-agent"></a>
### Agent reference — current state

| Field | Value |
| --- | --- |
| Target | `targets/react2shell` (`@zazzles/react2shell`), App Router + RSC |
| Installed versions | Next.js **16.5.3**, React / React DOM 19.0.0 |
| Former advisory | [GHSA-9qr9-h5gf-34mp](https://github.com/advisories/GHSA-9qr9-h5gf-34mp) / CVE-2025-66478 (critical, CWE-502, RCE in the React flight protocol) |
| Status | **Remediated** — `next@16.5.3` is outside the advisory's affected range |
| Expected finding | **None.** SCA tools should no longer report this graph |
| Tests | `scripts/check-audit.mjs` (audit snapshot); `scripts/test-react2shell.mjs` (runtime regression guard) |

<a id="sca-001-history"></a>
### What it was

The React **flight protocol** serializes server components as a stream of
references and models; the affected decoder in `next@15.0.4` reconstructed
objects from that stream with insufficient validation. A crafted multipart
request to a Server Action endpoint could make the **server** evaluate
expressions during decoding. The lab's probe made it compute arithmetic and
surface the product in a redirect digest — a value that never existed in the
request bytes, which is what proved server-side execution.

The fixture's application code was always ordinary and benign (a plain Server
Action that logs a truncated message). The flaw was entirely in the pinned RSC
runtime, which is what made it an SCA target rather than a SAST one.

<a id="sca-001-fix"></a>
### How it was fixed

`targets/react2shell` was upgraded from `next@15.0.4` to `next@16.5.3`, a
release outside the advisory's affected range. The same upgrade moved the main
lab app from `next@13.4.19` to `16.5.3`. Both apps still bind `127.0.0.1` only
and are for local, isolated testing.

| | Before | After |
| --- | --- | --- |
| Dependency | `next@15.0.4` (fixture), `next@13.4.19` (main) | `next@16.5.3` (both) |
| `pnpm audit --prod` | reported the Next advisories | reports none for `next` |
| Runtime | crafted RSC request executed server-side arithmetic | the crafted request no longer executes |

<a id="sca-001-tests"></a>
### Automated tests

- `scripts/check-audit.mjs` (`pnpm audit:check`): `pnpm audit --prod --json` must
  match the committed `tests/expected-audit.json` snapshot, which was
  regenerated after the upgrade.
- `scripts/test-react2shell.mjs`: sends the former exploit's crafted request and
  asserts the server-computed marker does **not** appear, confirming the decoder
  no longer evaluates it on `next@16.5.3`.

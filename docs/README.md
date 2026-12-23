# Zazzles vulnerability lab — documentation

Scenario metadata is machine-readable in `lib/catalog.json`; the scenario index page at `/vulnerabilities` renders it. Tests assert that the per-scenario documentation stays in sync with the catalog.

New to the vocabulary? Start with the [glossary](#glossary).

## Reference documents

| Document | Purpose |
| --- | --- |
| [architecture.md](architecture.md) | Workspace layout, runtime architecture, test layers |
| [setup-and-testing.md](setup-and-testing.md) | Install, run, and every test command with what it proves |
| [validation-and-sanitization.md](validation-and-sanitization.md) | Validation, sanitization and escaping patterns in the routes |
| [adding-scenarios.md](adding-scenarios.md) | Checklist for adding a new scenario |

<a id="anchor-contract"></a>
## How each module is structured (anchor contract)

Every module opens with a **Contents** table and every scenario has the same five linkable sections. The anchors are stable and follow one pattern, so agents and humans can deep-link without reading surrounding material:

| Section | Anchor | Audience / contents |
| --- | --- | --- |
| Scenario | `#<id>` | e.g. `#sql-001` — heading |
| Agent reference | `#<id>-agent` | Compact, self-contained block: source path(s), route, data flow, test files |
| Student guide | `#<id>-student` | Explanation with a code excerpt |
| Exploit lab | `#<id>-exploit` | Steps with **Burp Suite, Postman, and curl** variants plus the expected observation |
| Vuln vs protected | `#<id>-safe` | Side-by-side table of the routes of the scenario |
| Tests | `#<id>-tests` | Automated coverage |

All steps are safe: harmless markers (`42`, `zazzles-*-marker`, computed arithmetic), synthetic data, loopback addresses only.

<a id="glossary"></a>
## Glossary (plain-language)

Terms used across the modules, defined once here; modules link or use them freely.

| Term | Meaning |
| --- | --- |
| SAST | *Static Application Security Testing* — a tool that reads source code and flags dangerous patterns |
| SCA | *Software Composition Analysis* — a tool that checks your dependency list against published vulnerability databases |
| CWE / CVE / GHSA | Dictionaries: weakness **types** (CWE-89 = SQL injection), publicly **disclosed vulnerabilities** (CVE numbers), and GitHub **advisory** IDs |
| source / sink / taint | The **source** is where attacker-controlled data enters; the **sink** is the dangerous operation it must not reach; the **taint path** is everything between them |
| payload | The input an attacker sends to trigger a flaw |
| marker | A harmless proof-of-execution value this lab uses (`42`, `zazzles-*-marker`) — if it appears, code ran |
| SSR | *Server-side rendering* — the server builds the finished HTML; the browser receives it ready-made |
| Pages Router / App Router | The two ways Next.js organizes an app. The main lab uses the older Pages Router; the React2Shell fixture uses the newer App Router |
| RSC / Server Action / flight protocol | App Router features: components and form-handler functions that **run on the server**, and the stream format React uses to ship their output to the browser |
| parameterized query / bound parameter | SQL sent with placeholders (`$1`) and the values traveling separately, so data can never be read as SQL code |
| stacked statements | More than one SQL statement executed in a single call |
| reflected vs stored XSS | *Reflected*: the payload comes back immediately in the same response. *Stored*: it is saved and runs for later visitors |
| innerHTML | The browser API that sets an element's content **as raw HTML** (the browser parses it) — unlike setting text, which never interprets markup |
| CSP | *Content-Security-Policy* — a response header the browser enforces, allowlisting what a page may load or execute |
| SSRF | *Server-side request forgery* — making the server fetch a URL of the attacker's choosing |
| open redirect | Sending visitors to an attacker-chosen destination through a link on your trusted site |
| scrypt | A deliberately slow, salted password-hashing function — verification is cheap for one password, expensive for mass guessing |
| allowlist vs blocklist | Permitting only known-good entries vs trying to enumerate every bad one; allowlists fail safer |
| PGlite | PostgreSQL compiled to WebAssembly, running inside the Node process — no database server, no persistence |
| operator injection | A request value that is an object such as `{ "$ne": "" }`, which a MongoDB query reads as an operator and not as a value |
| hydration | React attaching event behavior to server-rendered HTML once it reaches the browser |
| multipart body | A request-body format carrying multiple form fields (used for file uploads and Server Action posts) |

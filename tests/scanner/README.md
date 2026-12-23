# Prototype pollution scanner tests

Run these source-only regressions with a Zazzles binary that includes the `pollution` family.

```bash
ZAZZLES_SCAN=/absolute/path/to/scan node --test tests/scanner/prototype-pollution.test.mjs
```

The suite copies the text fixtures into disposable directories that use Next.js 13.4.19 Pages
Router or App Router conventions. It writes synthetic package metadata for each Lodash version
and runs the scanner offline. The checked-in files use `.ts.txt` so Next.js never loads them
as application routes.

The assertions check source locations, key facts, and assessment state. They require Node.js and
the scanner binary. Package metadata is read as fixture data.

## Compare scanners

Export regular TypeScript files for all seven projects. The command prints the temporary
directory. Its `expected-scanner-findings.json` lists each source file with:

- `expectedFinding`: whether the source is exploitable, for any scanner;
- `expectedPath`: what the Zazzles scanner records, `raw`, `guarded`, `review` or `absent`;
- `advisory`: the CVE, where the weakness is in an installed dependency.

A source can be exploitable without a `raw` path.

```bash
fixture_dir=$(node scripts/export-prototype-pollution-fixtures.mjs)
semgrep scan --config /absolute/path/to/rules.yml --json "$fixture_dir"
```

Add `--combined` to export one project that holds every affected-pin fixture, for a single scan
and a single report.

Use the same directory with another scanner to compare the results against the manifest.
A rule that analyzes only source may report both Lodash pins. Compare each pin separately.
